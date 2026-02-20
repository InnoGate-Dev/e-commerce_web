package main

import (
	"context"
	"ecommce-backend/internal/config"
	"ecommce-backend/internal/gateway"
	"ecommce-backend/internal/handlers"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/pkg/database"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/service"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	gorillaHandlers "github.com/gorilla/handlers"
	"github.com/gorilla/mux"
)

// App holds all the application dependencies
type App struct {
	Config      *config.Config
	DBConn      *database.Database
	RedisClient *database.RedisClient
	RabbitClient    *rabbitmq.Client
	GatewayClient   *gateway.Client
	RequirementsClient *gateway.RequirementsClient
	ShopClient      *gateway.ShopClient
	SearchClient    *gateway.SearchClient
	// StorageClient    *storage.Client
	TokenBlacklist   *middleware.TokenBlacklist
	ServiceContainer *service.ServiceContainer
	HandlerContainer *handlers.HandlerContainer
	Router           *mux.Router
	Server           *http.Server
}

func main() {
	app := &App{}

	if err := app.Initialize(); err != nil {
		log.Fatalf("Failed to initialize application: %v", err)
	}
	defer app.Cleanup()

	if err := app.Start(); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

// Initialize sets up all application dependencies
func (a *App) Initialize() error {
	var err error

	// Load configuration
	a.Config, err = config.LoadConfig()
	if err != nil {
		return fmt.Errorf("loading config: %w", err)
	}

	// Initialize JWT config first to make it available globally
	// This ensures the same JWT secret is used throughout the application
	config.InitJWTConfig(a.Config)

	// Initialize GCS config to make it available globally
	config.InitGCSConfig(a.Config)

	// Validate JWT secret
	if a.Config.JWT.Secret == "" {
		return fmt.Errorf("JWT secret cannot be empty")
	}

	// Initialize database connections
	if err := a.initializeDatabase(); err != nil {
		return fmt.Errorf("initializing database: %w", err)
	}

	if err := a.initializeRedis(); err != nil {
		return fmt.Errorf("initializing redis: %w", err)
	}

	if err := a.initializeRabbitMQ(); err != nil {
		log.Printf("WARNING: Failed to initialize RabbitMQ: %v. Recommendation features may be unavailable.", err)
		// We don't return error here to allow the app to start even if RabbitMQ is down, 
		// but typically for microservices architecture you might want to fail hard.
		// but typically for microservices architecture you might want to fail hard.
		// Given user requirement "integrate", we'll log warning.
	}

	a.initializeGatewayClient()

	if err := a.initializeServices(); err != nil {
		return fmt.Errorf("initializing services: %w", err)
	}

	a.initializeHandlers()
	a.setupRouter()
	a.setupRoutes()

	return nil
}

// initializeDatabase sets up the PostgreSQL connection
func (a *App) initializeDatabase() error {
	var err error

	a.DBConn, err = database.NewPostgresConnection(a.Config)
	if err != nil {
		return fmt.Errorf("connecting to database: %w", err)
	}

	if a.DBConn.DB == nil {
		return fmt.Errorf("database connection is nil")
	}

	return nil
}

// initializeRedis sets up the Redis connection
func (a *App) initializeRedis() error {
	var err error

	a.RedisClient, err = database.NewRedisConnection(a.Config)
	if err != nil {
		return fmt.Errorf("creating redis client: %w", err)
	}

	if a.RedisClient == nil {
		return fmt.Errorf("redis client is nil")
	}

	// Initialize token blacklist
	a.TokenBlacklist = middleware.NewTokenBlacklist(a.RedisClient.Client)

	return nil
}

// initializeRabbitMQ sets up the RabbitMQ connection
func (a *App) initializeRabbitMQ() error {
	var err error
	
	// Try to connect to RabbitMQ with retry logic
	for i := 0; i < 5; i++ {
		a.RabbitClient, err = rabbitmq.NewClient(a.Config.RabbitMQURL)
		if err == nil {
			log.Printf("Successfully connected to RabbitMQ at %s", a.Config.RabbitMQURL)
			return nil
		}
		log.Printf("Attempt %d: Failed to connect to RabbitMQ: %v. Retrying...", i+1, err)
		time.Sleep(2 * time.Second)
	}
	
	return fmt.Errorf("failed to connect to RabbitMQ after 5 attempts: %w", err)
}

func (a *App) initializeGatewayClient() {
	a.GatewayClient = gateway.NewClient(a.Config.APIGatewayURL)
	a.RequirementsClient = gateway.NewRequirementsClient(a.Config.APIGatewayURL)
	a.ShopClient = gateway.NewShopClient(a.Config.APIGatewayURL)
	a.SearchClient = gateway.NewSearchClient(a.Config.RabbitMQURL)
}


// initializeServices sets up all business logic services
func (a *App) initializeServices() error {
	// Initialize repositories
	repos := repository.NewRepositories(a.DBConn.DB)

	// Initialize service container with JWT secret
	a.ServiceContainer = service.NewServiceContainer(
		repos.User,
		repos.Category,
		repos.Product,
		repos.Shop,
		repos.Quotation,
		repos.QuotationItem,
		repos.Order,
		repos.Review,
		repos.Requirement,
		repos.Cart,
		repos.ProductModel,
		a.DBConn.DB, // Pass DB connection for transactions
		a.RabbitClient,
	)

	return nil
}

// // initializeHandlers sets up handler instances
func (a *App) initializeHandlers() {
	a.HandlerContainer = handlers.NewHandlerContainer(
		a.ServiceContainer, 
		a.RabbitClient, 
		a.GatewayClient,
		a.RequirementsClient,
		a.ShopClient,
		a.SearchClient,
	)
}

// setupRouter configures the Gorilla Mux router with middleware
func (a *App) setupRouter() {
	a.Router = mux.NewRouter()
	a.Router.StrictSlash(false)

	// Apply middleware (CORS is handled at server level with gorilla/handlers)
	a.Router.Use(middleware.Logger())
	a.Router.Use(middleware.RequestID())
	a.Router.Use(middleware.DatabaseMiddleware(a.DBConn))

	// Add debug middleware only in development mode
	if strings.ToLower(a.Config.Server.Mode) == "debug" || strings.ToLower(a.Config.Server.Mode) == "development" {
		log.Println("WARNING: Running in debug mode with token debugging enabled")
		a.Router.Use(middleware.DebugHandler)
	}
}

func (a *App) setupRoutes() {
	//rateLimiter := middleware.NewRateLimiter(a.RedisClient.Client)

	// Health check route (public)
	a.Router.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{
			"status": "healthy",
		})
	}).Methods("GET")

	// Debug endpoint - only available in development/debug mode
	if strings.ToLower(a.Config.Server.Mode) == "debug" || strings.ToLower(a.Config.Server.Mode) == "development" {
		a.Router.HandleFunc("/debug/token", func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")

			// Get token from query parameter for debugging
			token := r.URL.Query().Get("token")
			if token == "" {
				w.WriteHeader(http.StatusBadRequest)
				json.NewEncoder(w).Encode(map[string]string{
					"error": "Missing token parameter",
				})
				return
			}

			// Log token info
			log.Printf("Debug request for token: %s", token)
			middleware.DebugToken(token)

			w.WriteHeader(http.StatusOK)
			json.NewEncoder(w).Encode(map[string]string{
				"message": "Token debug info logged to console",
			})
		}).Methods("GET")
	}

	a.Router.HandleFunc("/test-cors", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{
			"message": "CORS is working!",
			"origin":  r.Header.Get("Origin"),
			"method":  r.Method,
		})
	}).Methods("GET")

	publicRouter := a.Router.PathPrefix("/api").Subrouter()
	
	protectedRouter := a.Router.PathPrefix("/api").Subrouter()
	protectedRouter.Use(middleware.AuthMiddleware(a.Config.JWT.Secret))
	protectedRouter.Use(middleware.BlacklistMiddleware(a.TokenBlacklist))

	a.HandlerContainer.RegisterProtectedRoutes(protectedRouter)
	a.HandlerContainer.RegisterPublicRoutes(publicRouter)
}

func (a *App) Start() error {
	serverAddr := fmt.Sprintf("%s:%s", a.Config.Server.Host, a.Config.Server.Port)

	// Configure CORS using gorilla/handlers
	allowedOrigins := gorillaHandlers.AllowedOrigins([]string{
		"*",
		// "http://localhost:8080",
		// "http://localhost:8081",
		// "http://localhost:8083",
		// "http://localhost:8082",
		// "http://localhost:5173",
		// "http://localhost:3000",
		// "http://localhost:4173",
		// "http://127.0.0.1:8080",
		// "http://127.0.0.1:8082",
		// "http://127.0.0.1:5173",
		// "http://127.0.0.1:3000",
		// "http://localhost:8083",
	})
	allowedMethods := gorillaHandlers.AllowedMethods([]string{
		http.MethodGet,
		http.MethodPost,
		http.MethodPut,
		http.MethodDelete,
		http.MethodOptions,
		http.MethodHead,
		http.MethodPatch,
	})
	allowedHeaders := gorillaHandlers.AllowedHeaders([]string{
		"Accept",
		"Authorization",
		"Content-Type",
		"X-CSRF-Token",
		"X-Requested-With",
		"Origin",
	})
	allowCredentials := gorillaHandlers.AllowCredentials()

	// Wrap the router with CORS handler
	corsHandler := gorillaHandlers.CORS(allowedOrigins, allowedMethods, allowedHeaders, allowCredentials)(a.Router)

	a.Server = &http.Server{
		Addr:         serverAddr,
		Handler:      corsHandler,
		ReadTimeout:  time.Duration(a.Config.Server.ReadTimeout) * time.Second,
		WriteTimeout: time.Duration(a.Config.Server.WriteTimeout) * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		log.Printf("Starting server on %s in %s mode", serverAddr, a.Config.Server.Mode)
		if err := a.Server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Error starting server: %v", err)
		}
	}()

	<-quit
	log.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := a.Server.Shutdown(ctx); err != nil {
		return fmt.Errorf("server forced to shutdown: %w", err)
	}

	log.Println("Server exited")
	return nil
}

// Cleanup closes all connections and cleans up resources
func (a *App) Cleanup() {
	if a.DBConn != nil {
		if err := a.DBConn.Close(); err != nil {
			log.Printf("Error closing database connection: %v", err)
		}
	}

	if a.RedisClient != nil {
		if err := a.RedisClient.Close(); err != nil {
			log.Printf("Error closing redis connection: %v", err)
		}
	}

	if a.RabbitClient != nil {
		a.RabbitClient.Close()
	}
}
