package gateway

import (
	"context"
	pb "ecommce-backend/internal/proto"
	"fmt"
	"log"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/streadway/amqp"
	"google.golang.org/protobuf/proto"
)

// SearchClient handles communication with the Search Service via RabbitMQ RPC
type SearchClient struct {
	conn    *amqp.Connection
	channel *amqp.Channel
	queue   amqp.Queue
	url             string
	mu              sync.RWMutex
	isReady         bool
	pendingRequests map[string]chan *pb.SearchResponse
}

// NewSearchClient creates a new search service client using RabbitMQ
func NewSearchClient(rabbitMQURL string) *SearchClient {
	client := &SearchClient{
		url:             rabbitMQURL,
		pendingRequests: make(map[string]chan *pb.SearchResponse),
	}

	if err := client.connect(); err != nil {
		log.Printf("Failed to connect to RabbitMQ for search client: %v", err)
	}

	go client.handleReconnect()

	return client
}

func (c *SearchClient) connect() error {
	c.mu.Lock()
	defer c.mu.Unlock()

	var err error
	c.conn, err = amqp.Dial(c.url)
	if err != nil {
		return fmt.Errorf("failed to dial rabbitmq: %w", err)
	}

	c.channel, err = c.conn.Channel()
	if err != nil {
		c.conn.Close()
		return fmt.Errorf("failed to open channel: %w", err)
	}

	// Declare the search_requests exchange
	err = c.channel.ExchangeDeclare(
		"search_requests", // name
		"direct",          // type
		true,              // durable
		false,             // auto-deleted
		false,             // internal
		false,             // no-wait
		nil,               // arguments
	)
	if err != nil {
		c.channel.Close()
		c.conn.Close()
		return fmt.Errorf("failed to declare exchange: %w", err)
	}

	// Declare a reply queue for RPC responses
	c.queue, err = c.channel.QueueDeclare(
		"",    // name (empty = server generates unique name)
		false, // durable
		true,  // delete when unused
		true,  // exclusive
		false, // no-wait
		nil,   // arguments
	)
	if err != nil {
		c.channel.Close()
		c.conn.Close()
		return fmt.Errorf("failed to declare reply queue: %w", err)
	}

	c.isReady = true
	log.Printf("Search client initialized with reply queue: %s", c.queue.Name)

	go c.listen() // Start listening for responses

	return nil
}

func (c *SearchClient) handleReconnect() {
	for {
		c.mu.RLock()
		isReady := c.isReady
		conn := c.conn
		c.mu.RUnlock()

		if !isReady || (conn != nil && conn.IsClosed()) {
			c.mu.Lock()
			c.isReady = false
			c.mu.Unlock()

			log.Println("SearchClient: RabbitMQ connection lost. Attempting to reconnect...")

			for {
				if err := c.connect(); err != nil {
					log.Printf("SearchClient: Failed to reconnect: %v. Retrying in 5 seconds...", err)
					time.Sleep(5 * time.Second)
					continue
				}
				log.Println("SearchClient: Reconnected to RabbitMQ")
				break
			}
		}

		// Unlock and wait for close notification
		c.mu.RLock()
		currentConn := c.conn
		c.mu.RUnlock()

		if currentConn != nil && !currentConn.IsClosed() {
			notify := currentConn.NotifyClose(make(chan *amqp.Error))
			<-notify
		} else {
			// If already closed or nil, just wait a bit before checking/reconnecting again
			time.Sleep(1 * time.Second)
		}
	}
}

// listen consumes messages from the reply queue and dispatches them to pending requests
func (c *SearchClient) listen() {
	var msgs <-chan amqp.Delivery
	var err error

	c.mu.RLock()
	channel := c.channel
	queueName := c.queue.Name
	c.mu.RUnlock()

	if channel == nil {
		return
	}

	msgs, err = channel.Consume(
		queueName, // queue
		"",        // consumer
		true,      // auto-ack
		false,     // exclusive
		false,     // no-local
		false,     // no-wait
		nil,       // args
	)
	if err != nil {
		log.Printf("SearchClient: Failed to consume from reply queue: %v", err)
		return
	}

	log.Println("SearchClient: Started listening for RPC responses")

	for d := range msgs {
		corrId := d.CorrelationId

		c.mu.RLock()
		respCh, ok := c.pendingRequests[corrId]
		c.mu.RUnlock()

		if ok {
			var checkErr error
			var response pb.SearchResponse
			if checkErr = proto.Unmarshal(d.Body, &response); checkErr != nil {
				log.Printf("SearchClient: Failed to unmarshal response: %v", checkErr)
				continue
			}
			
			// Non-blocking send
			select {
			case respCh <- &response:
			default:
				log.Printf("SearchClient: Warning: response channel blocked or closed for %s", corrId)
			}
		} else {
			log.Printf("SearchClient: Received response for unknown correlation ID: %s", corrId)
		}
	}
	log.Println("SearchClient: Stopped listening (channel closed)")
}

// performRPCSearch performs an RPC search request via RabbitMQ
func (c *SearchClient) performRPCSearch(ctx context.Context, routingKey string, req *pb.SearchRequest) (*pb.SearchResponse, error) {
	c.mu.RLock()
	if !c.isReady {
		c.mu.RUnlock()
		return nil, fmt.Errorf("search client not connected to RabbitMQ")
	}
	channel := c.channel
	// queueName := c.queue.Name // Not needed for publishing directly, used in ReplyTo
	queueName := c.queue.Name
	c.mu.RUnlock()

	// Marshal the request using protobuf
	body, err := proto.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("marshaling request: %w", err)
	}

	corrID := uuid.New().String()
	respCh := make(chan *pb.SearchResponse, 1)

	c.mu.Lock()
	if c.pendingRequests == nil {
		c.pendingRequests = make(map[string]chan *pb.SearchResponse)
	}
	c.pendingRequests[corrID] = respCh
	c.mu.Unlock()

	defer func() {
		c.mu.Lock()
		delete(c.pendingRequests, corrID)
		c.mu.Unlock()
	}()

	// Publish the request
	err = channel.Publish(
		"search_requests", // exchange
		routingKey,        // routing key
		false,             // mandatory
		false,             // immediate
		amqp.Publishing{
			ContentType:   "application/protobuf",
			CorrelationId: corrID,
			ReplyTo:       queueName,
			Body:          body,
		})
	if err != nil {
		return nil, fmt.Errorf("publishing request: %w", err)
	}

	// Wait for response with timeout
	select {
	case response := <-respCh:
		return response, nil
	case <-time.After(10 * time.Second):
		return nil, fmt.Errorf("search request timeout")
	case <-ctx.Done():
		return nil, ctx.Err()
	}
}

// SearchProducts searches for products using the search service
func (c *SearchClient) SearchProducts(ctx context.Context, query string, limit int) (*pb.SearchResponse, error) {
	req := &pb.SearchRequest{
		Query:  query,
		Limit:  int32(limit),
		Offset: 0,
	}
	return c.performRPCSearch(ctx, "search.product", req)
}

// SearchShops searches for shops using the search service
func (c *SearchClient) SearchShops(ctx context.Context, query string, limit int) (*pb.SearchResponse, error) {
	req := &pb.SearchRequest{
		Query:  query,
		Limit:  int32(limit),
		Offset: 0,
	}
	return c.performRPCSearch(ctx, "search.shop", req)
}

// SearchRequirements searches for requirements using the search service
func (c *SearchClient) SearchRequirements(ctx context.Context, query string, limit int) (*pb.SearchResponse, error) {
	req := &pb.SearchRequest{
		Query:  query,
		Limit:  int32(limit),
		Offset: 0,
	}
	return c.performRPCSearch(ctx, "search.requirements", req)
}

// Close closes the RabbitMQ connection
func (c *SearchClient) Close() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.channel != nil {
		c.channel.Close()
	}
	if c.conn != nil {
		c.conn.Close()
	}
}

