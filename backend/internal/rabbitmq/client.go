package rabbitmq

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"sync"
	"time"

	"ecommce-backend/internal/domain"
	pb "ecommce-backend/internal/proto"

	"github.com/streadway/amqp"
	"google.golang.org/protobuf/proto"
)

type Client struct {
	conn         *amqp.Connection
	ch           *amqp.Channel
	msgs         <-chan amqp.Delivery
	replyQueue   amqp.Queue
	rpcQueueName string

	mu              sync.Mutex
	pendingRequests map[string]chan RecommendationResponse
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
	conn, err := amqp.Dial(url)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to RabbitMQ: %v", err)
	}

	ch, err := conn.Channel()
	if err != nil {
		conn.Close()
		return nil, fmt.Errorf("failed to open a channel: %v", err)
	}

	// Declare exchange for events (idempotent if already exists)
	err = ch.ExchangeDeclare(
		"ecommerce_events", // name
		"topic",            // type
		true,               // durable
		false,              // auto-deleted
		false,              // internal
		false,              // no-wait
		nil,                // arguments
	)
	if err != nil {
		ch.Close()
		conn.Close()
		return nil, fmt.Errorf("failed to declare exchange: %v", err)
	}

	// Declare callback queue for RPC (Exclusive to this connection)
	q, err := ch.QueueDeclare(
		"",    // name (random)
		false, // durable
		false, // delete when unused
		true,  // exclusive
		false, // no-wait
		nil,   // arguments
	)
	if err != nil {
		ch.Close()
		conn.Close()
		return nil, fmt.Errorf("failed to declare callback queue: %v", err)
	}

	msgs, err := ch.Consume(
		q.Name, // queue
		"",     // consumer
		true,   // auto-ack
		false,  // exclusive
		false,  // no-local
		false,  // no-wait
		nil,    // args
	)
	if err != nil {
		ch.Close()
		conn.Close()
		return nil, fmt.Errorf("failed to register callback consumer: %v", err)
	}

	client := &Client{
		conn:            conn,
		ch:              ch,
		msgs:            msgs,
		replyQueue:      q,
		rpcQueueName:    "recommendation_requests",
		pendingRequests: make(map[string]chan RecommendationResponse),
	}

	// Start background listener for responses
	go client.listen()

	return client, nil
}

func (c *Client) listen() {
	for d := range c.msgs {
		corrId := d.CorrelationId
		
		c.mu.Lock()
		ch, ok := c.pendingRequests[corrId]
		c.mu.Unlock()

		if ok {
			var resp RecommendationResponse
			if err := json.Unmarshal(d.Body, &resp); err != nil {
				log.Printf("Failed to unmarshal response: %v", err)
				// Consider sending error to channel
				continue 
			}
			// Non-blocking send, just in case
			select {
			case ch <- resp:
			default:
				log.Printf("Warning: response channel blocked or closed for %s", corrId)
			}
		} else {
			log.Printf("Received response for unknown correlation ID: %s", corrId)
		}
	}
}

func (c *Client) Close() {
	c.ch.Close()
	c.conn.Close()
}

// PublishEvent sends a fire-and-forget event
func (c *Client) PublishEvent(userId, itemId, eventType string) error {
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

	return c.ch.Publish(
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

	err = c.ch.Publish(
		"",             // exchange
		c.rpcQueueName, // routing key
		false,          // mandatory
		false,          // immediate
		amqp.Publishing{
			ContentType:   "application/json",
			CorrelationId: corrId,
			ReplyTo:       c.replyQueue.Name,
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

	req := &pb.IndexProductRequest{
		Id:          product.ID.String(),
		Name:        product.Name,
		Description: description,
		Price:       price,
		CategoryId:  categoryID,
		ShopId:      product.ShopID.String(),
		ImageUrl:    imageURL,
	}

	body, err := proto.Marshal(req)
	if err != nil {
		return fmt.Errorf("failed to marshal protobuf message: %v", err)
	}

	routingKey := "product.created"

	return c.ch.Publish(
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
	req := &pb.DeleteProductRequest{
		Id: productID,
	}

	body, err := proto.Marshal(req)
	if err != nil {
		return fmt.Errorf("failed to marshal protobuf message: %v", err)
	}

	routingKey := "product.deleted"

	return c.ch.Publish(
		"ecommerce_events", // exchange
		routingKey,         // routing key
		false,              // mandatory
		false,              // immediate
		amqp.Publishing{
			ContentType: "application/x-protobuf",
			Body:        body,
		})
}
