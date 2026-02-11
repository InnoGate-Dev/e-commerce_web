package rabbitmq

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"sync"
	"time"

	"ecommce-backend/internal/domain"
	notifpb "ecommce-backend/internal/notificationpb"

	"github.com/streadway/amqp"
	"google.golang.org/protobuf/proto"
	"google.golang.org/protobuf/types/known/timestamppb"
)

type Client struct {
	url          string
	conn         *amqp.Connection
	ch           *amqp.Channel
	msgs         <-chan amqp.Delivery
	replyQueue   amqp.Queue
	rpcQueueName string

	mu              sync.RWMutex
	pendingRequests map[string]chan RecommendationResponse
	isReady         bool
}

type RecommendationRequest struct {
	UserId string `json:"user_id"`
	Limit  int    `json:"limit"`
	Offset int    `json:"offset"`
	Type   string `json:"type"` // "product", "shop", "requirement"
}

type RecommendationResponse struct {
	Ids     []string `json:"ids"`
	Error   string   `json:"error,omitempty"`
	Success bool     `json:"success"`
}

func NewClient(url string) (*Client, error) {
	client := &Client{
		url:             url,
		rpcQueueName:    "recommendation_requests",
		pendingRequests: make(map[string]chan RecommendationResponse),
	}

	if err := client.connect(); err != nil {
		return nil, err
	}

	go client.handleReconnect()

	return client, nil
}

func (c *Client) connect() error {
	c.mu.Lock()
	defer c.mu.Unlock()

	var err error
	c.conn, err = amqp.Dial(c.url)
	if err != nil {
		return fmt.Errorf("failed to connect to RabbitMQ: %v", err)
	}

	c.ch, err = c.conn.Channel()
	if err != nil {
		c.conn.Close()
		return fmt.Errorf("failed to open a channel: %v", err)
	}

	// Declare exchange for events (idempotent)
	err = c.ch.ExchangeDeclare(
		"ecommerce_events", // name
		"topic",            // type
		true,               // durable
		false,              // auto-deleted
		false,              // internal
		false,              // no-wait
		nil,                // arguments
	)
	if err != nil {
		c.ch.Close()
		c.conn.Close()
		return fmt.Errorf("failed to declare exchange: %v", err)
	}

	// Declare callback queue for RPC
	q, err := c.ch.QueueDeclare(
		"",    // name (random)
		false, // durable
		false, // delete when unused
		true,  // exclusive
		false, // no-wait
		nil,   // arguments
	)
	if err != nil {
		c.ch.Close()
		c.conn.Close()
		return fmt.Errorf("failed to declare callback queue: %v", err)
	}

	c.msgs, err = c.ch.Consume(
		q.Name, // queue
		"",     // consumer
		true,   // auto-ack
		false,  // exclusive
		false,  // no-local
		false,  // no-wait
		nil,    // args
	)
	if err != nil {
		c.ch.Close()
		c.conn.Close()
		return fmt.Errorf("failed to register callback consumer: %v", err)
	}

	c.replyQueue = q
	c.isReady = true

	// Start background listener for responses (this one will exit when channel closes)
	go c.listen()

	log.Println("Connected to RabbitMQ")
	return nil
}

func (c *Client) handleReconnect() {
	for {
		c.mu.Lock()
		if !c.isReady || c.conn.IsClosed() {
			c.isReady = false
			c.mu.Unlock()
			
			log.Println("RabbitMQ connection lost. Attempting to reconnect...")
			
			for {
				if err := c.connect(); err != nil {
					log.Printf("Failed to reconnect: %v. Retrying in 5 seconds...", err)
					time.Sleep(5 * time.Second)
					continue
				}
				break
			}
		} else {
             // If connected, we need to unlock before blocking on NotifyClose
             // We need a mechanism to know when it closes without holding the lock
             conn := c.conn
             c.mu.Unlock()
             
             // Block until connection closes
             notify := conn.NotifyClose(make(chan *amqp.Error))
             <-notify
		}
	}
}

func (c *Client) listen() {
	// Consuming from c.msgs.
    // Note: c.msgs is replaced on reconnection, but this goroutine only sees the one passed to it?
    // Actually c.connect updates c.msgs.
    // We should grab the channel inside the lock in connect, but here we are iterating.
    // When the channel closes, the loop ends.
    // Since we start a NEW go c.listen() in connect(), this is fine.
    
    // However, we need to be careful accessing c.pendingRequests
	for d := range c.msgs {
		corrId := d.CorrelationId
		
		c.mu.RLock()
		ch, ok := c.pendingRequests[corrId]
		c.mu.RUnlock()

		if ok {
			var resp RecommendationResponse
			if err := json.Unmarshal(d.Body, &resp); err != nil {
				log.Printf("Failed to unmarshal response: %v", err)
				continue 
			}
			select {
			case ch <- resp:
			default:
				log.Printf("Warning: response channel blocked or closed for %s", corrId)
			}
		} else {
			log.Printf("Received response for unknown correlation ID: %s", corrId)
		}
	}
    log.Println("Stopped listening for RabbitMQ responses (channel closed)")
}

func (c *Client) Close() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.ch != nil {
		c.ch.Close()
	}
	if c.conn != nil {
		c.conn.Close()
	}
}

// PublishEvent sends a fire-and-forget event
func (c *Client) PublishEvent(userId, itemId, eventType string) error {
	c.mu.RLock()
	if !c.isReady {
		c.mu.RUnlock()
		return fmt.Errorf("not connected to RabbitMQ")
	}
	ch := c.ch
	c.mu.RUnlock()

	event := map[string]interface{}{
		"user_id":    userId,
		"product_id": itemId,
		"type":       eventType,
		"timestamp":  time.Now(),
	}

	body, err := json.Marshal(event)
	if err != nil {
		return err
	}

	routingKey := fmt.Sprintf("user.%s", eventType)

	return ch.Publish(
		"ecommerce_events", // exchange
		routingKey,         // routing key
		false,              // mandatory
		false,              // immediate
		amqp.Publishing{
			ContentType: "application/json",
			Body:        body,
		})
}

func randomString(l int) string {
	bytes := make([]byte, l)
	for i := 0; i < l; i++ {
		bytes[i] = byte(rand.Intn(26) + 65)
	}
	return string(bytes)
}

// GetRecommendations sends an RPC request and waits for response or timeout
func (c *Client) GetRecommendations(userId string, limit int, recType string) ([]string, error) {
	c.mu.RLock()
	if !c.isReady {
		c.mu.RUnlock()
		return nil, fmt.Errorf("not connected to RabbitMQ")
	}
	ch := c.ch
	replyQueueName := c.replyQueue.Name
	rpcQueueName := c.rpcQueueName
	c.mu.RUnlock()

	req := RecommendationRequest{
		UserId: userId,
		Limit:  limit,
		Type:   recType,
	}

	body, err := json.Marshal(req)
	if err != nil {
		return nil, err
	}

	corrId := randomString(32)
	respCh := make(chan RecommendationResponse, 1)

	c.mu.Lock()
	c.pendingRequests[corrId] = respCh
	c.mu.Unlock()

	// Ensure cleanup
	defer func() {
		c.mu.Lock()
		delete(c.pendingRequests, corrId)
		c.mu.Unlock()
	}()

	err = ch.Publish(
		"",             // exchange
		rpcQueueName,   // routing key
		false,          // mandatory
		false,          // immediate
		amqp.Publishing{
			ContentType:   "application/json",
			CorrelationId: corrId,
			ReplyTo:       replyQueueName,
			Body:          body,
		})
	if err != nil {
		return nil, fmt.Errorf("failed to publish request: %v", err)
	}

	timeout := 5 * time.Second
	select {
	case res := <-respCh:
		if !res.Success {
			return nil, fmt.Errorf("service returned error: %s", res.Error)
		}
		return res.Ids, nil
	case <-time.After(timeout):
		return nil, fmt.Errorf("timeout waiting for recommendation response")
	}
}

// PublishProductIndexEvent publishes a product indexing event to RabbitMQ
func (c *Client) PublishProductIndexEvent(product *domain.Product) error {
	c.mu.RLock()
	if !c.isReady {
		c.mu.RUnlock()
		return fmt.Errorf("not connected to RabbitMQ")
	}
	ch := c.ch
	c.mu.RUnlock()

	var price float64
	if product.RetailPrice != nil {
		price = *product.RetailPrice
	} else if product.WholesalePrice != nil {
		price = *product.WholesalePrice
	}

	var description string
	if product.Description != nil {
		description = *product.Description
	}

	var categoryID string
	if product.CategoryID != nil {
		categoryID = product.CategoryID.String()
	}

	var imageURL string
	if len(product.Images) > 0 {
		imageURL = product.Images[0]
	}

	req := &notifpb.ProductCreated{
		Id:          product.ID.String(),
		Name:        product.Name,
		Description: description,
		Price:       price,
		CategoryId:  categoryID,
		ShopId:      product.ShopID.String(),
		ImageUrl:    imageURL,
	}

	notification := &notifpb.EventNotification{
		EventId:   fmt.Sprintf("evt_%d", time.Now().UnixNano()),
		EventType: "PRODUCT_CREATED",
		Timestamp: timestamppb.Now(),
		Payload: &notifpb.EventNotification_ProductCreated{
			ProductCreated: req,
		},
	}

	body, err := proto.Marshal(notification)
	if err != nil {
		return fmt.Errorf("failed to marshal protobuf message: %v", err)
	}

	routingKey := "product.created"

	return ch.Publish(
		"ecommerce_events", // exchange
		routingKey,         // routing key
		false,              // mandatory
		false,              // immediate
		amqp.Publishing{
			ContentType: "application/x-protobuf",
			Body:        body,
		})
}

// PublishProductDeleteEvent publishes a product deletion event to RabbitMQ
func (c *Client) PublishProductDeleteEvent(productID string) error {
	c.mu.RLock()
	if !c.isReady {
		c.mu.RUnlock()
		return fmt.Errorf("not connected to RabbitMQ")
	}
	ch := c.ch
	c.mu.RUnlock()

	req := &notifpb.ProductDeleted{
		Id: productID,
	}

	notification := &notifpb.EventNotification{
		EventId:   fmt.Sprintf("evt_%d", time.Now().UnixNano()),
		EventType: "PRODUCT_DELETED",
		Timestamp: timestamppb.Now(),
		Payload: &notifpb.EventNotification_ProductDeleted{
			ProductDeleted: req,
		},
	}

	body, err := proto.Marshal(notification)
	if err != nil {
		return fmt.Errorf("failed to marshal protobuf message: %v", err)
	}

	routingKey := "product.deleted"

	return ch.Publish(
		"ecommerce_events", // exchange
		routingKey,         // routing key
		false,              // mandatory
		false,              // immediate
		amqp.Publishing{
			ContentType: "application/x-protobuf",
			Body:        body,
		})
}
