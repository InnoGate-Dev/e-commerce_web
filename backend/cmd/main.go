package main

import (
	"context"
	"ecommce-backend/internal/config"

	//"ecommce-backend/internal/handlers"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/pkg/database"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/service"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
)

// App holds all the application dependencies
type App struct {
	Config      *config.Config
	DBConn      *database.Database
	RedisClient *database.RedisClient
	UserService *service.UserService

	Router *gin.Engine
	Server *http.Server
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

	// Initialize database connections
	if err := a.initializeDatabase(); err != nil {
		return fmt.Errorf("initializing database: %w", err)
	}

	if err := a.initializeRedis(); err != nil {
		return fmt.Errorf("initializing redis: %w", err)
	}

	// Initialize services
	if err := a.initializeServices(); err != nil {
		return fmt.Errorf("initializing services: %w", err)
	}

	// Initialize structured handlers
	a.initializeHandlers()

	// Setup router and routes
	a.setupRouter()
	a.setupRoutes()

	return nil
}

// initializeDatabase sets up the PostgreSQL connection and repository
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

	return nil
}

// initializeServices sets up all business logic services
func (a *App) initializeServices() error {
	// Initialize repositories with the database connection
	userRepo := repository.NewUserRepository(a.DBConn.DB) // Pass *sql.DB instead of queries

	// // JWT Service
	// jwtService := utils.NewJWTService(
	// 	a.Config.JWT.Secret,
	// 	a.Config.JWT.ExpirationTime,
	// 	a.Config.JWT.RefreshTime,
	// )

	// Initialize services
	a.UserService = service.NewUserService(userRepo)

	return nil
}

// initializeHandlers sets up structured handler instances
func (a *App) initializeHandlers() {
	// a.AdvertisementHandler = handlers.NewAdvertisementHandler(a.AdvertisementService)
	// a.AdMessageHandler = handlers.NewAdmessageHandler(a.AdMessageService)
}

// setupRouter configures the Gin router with middleware
func (a *App) setupRouter() {
	gin.SetMode(a.Config.Server.Mode)

	a.Router = gin.Default()
	a.Router.RedirectTrailingSlash = false
	a.Router.Use(middleware.CORS(middleware.DefaultCORSConfig()))

	a.Router.Use(middleware.Logger())
	a.Router.Use(middleware.RequestID())

	a.Router.Use(func(c *gin.Context) {
		c.Set("db", a.DBConn)
	})
}

func (a *App) setupRoutes() {
	middleware.NewRateLimiter(a.RedisClient.Client)

	// Health check route (public)
	a.Router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "healthy"})
	})

	a.Router.GET("/test-cors", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "CORS is working!",
			"origin":  c.GetHeader("Origin"),
			"method":  c.Request.Method,
		})
	})
}

// setupUserRoutes configures user-related routes
func (a *App) setupUserRoutes(rateLimiter *middleware.RateLimiter) {
	publicRoutes := a.Router.Group("/users")
	publicRoutes.Use(rateLimiter.AuthRateLimit())
	{
		// publicRoutes.POST("/login", handlers.UserLoginHandler(a.UserService))
		// publicRoutes.POST("/register", handlers.UserRegisterHandler(a.UserService))
	}

	// Protected routes (all other user routes require authentication)
	protectedRoutes := a.Router.Group("/users")
	protectedRoutes.Use(rateLimiter.APIRateLimit())
	protectedRoutes.Use(middleware.AuthMiddleware(a.Config.JWT.Secret))
	{

	}
}

// Start begins the HTTP server with graceful shutdown
func (a *App) Start() error {
	serverAddr := fmt.Sprintf("%s:%s", a.Config.Server.Host, a.Config.Server.Port)

	a.Server = &http.Server{
		Addr:         serverAddr,
		Handler:      a.Router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Channel to listen for interrupt signal to trigger shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	// Start server in goroutine
	go func() {
		log.Printf("Starting server on %s in %s mode", serverAddr, a.Config.Server.Mode)
		if err := a.Server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Error starting server: %v", err)
		}
	}()

	// Wait for interrupt signal
	<-quit
	log.Println("Shutting down server...")

	// Graceful shutdown with timeout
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
}
