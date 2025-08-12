package config

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"os"
	"strconv"
	"time"

	_ "github.com/lib/pq"
)

// DatabaseConfig holds database connection configuration
type DatabaseConfig struct {
	Host         string
	Port         int
	User         string
	Password     string
	DatabaseName string
	SSLMode      string
	MaxOpenConns int
	MaxIdleConns int
	MaxLifetime  time.Duration
}

// LoadDatabaseConfig loads database configuration from environment variables
func LoadDatabaseConfig() *DatabaseConfig {
	config := &DatabaseConfig{
		Host:         getEnv("DB_HOST", "localhost"),
		Port:         getEnvInt("DB_PORT", 5432),
		User:         getEnv("DB_USER", "postgres"),
		Password:     getEnv("DB_PASSWORD", ""),
		DatabaseName: getEnv("DB_NAME", "ecommerce"),
		SSLMode:      getEnv("DB_SSL_MODE", "disable"),
		MaxOpenConns: getEnvInt("DB_MAX_OPEN_CONNS", 25),
		MaxIdleConns: getEnvInt("DB_MAX_IDLE_CONNS", 5),
		MaxLifetime:  time.Duration(getEnvInt("DB_MAX_LIFETIME_MINUTES", 30)) * time.Minute,
	}

	return config
}

// GetConnectionString returns PostgreSQL connection string
func (c *DatabaseConfig) GetConnectionString() string {
	return fmt.Sprintf("host=%s port=%d user=%s password=%s dbname=%s sslmode=%s",
		c.Host, c.Port, c.User, c.Password, c.DatabaseName, c.SSLMode)
}

// Connect establishes a connection to the database
func (c *DatabaseConfig) Connect() (*sql.DB, error) {
	db, err := sql.Open("postgres", c.GetConnectionString())
	if err != nil {
		return nil, fmt.Errorf("failed to open database connection: %w", err)
	}

	// Configure connection pool
	db.SetMaxOpenConns(c.MaxOpenConns)
	db.SetMaxIdleConns(c.MaxIdleConns)
	db.SetConnMaxLifetime(c.MaxLifetime)

	// Test the connection
	if err := db.Ping(); err != nil {
		db.Close()
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	log.Printf("Successfully connected to database: %s@%s:%d/%s",
		c.User, c.Host, c.Port, c.DatabaseName)

	return db, nil
}

// MustConnect connects to the database and panics on error
func (c *DatabaseConfig) MustConnect() *sql.DB {
	db, err := c.Connect()
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	return db
}

// TestConnection tests if the database connection is working
func (c *DatabaseConfig) TestConnection() error {
	db, err := c.Connect()
	if err != nil {
		return err
	}
	defer db.Close()

	// Run a simple query to test the connection
	var version string
	err = db.QueryRow("SELECT version()").Scan(&version)
	if err != nil {
		return fmt.Errorf("failed to query database version: %w", err)
	}

	log.Printf("Database connection test successful. PostgreSQL version: %s", version)
	return nil
}

// RunMigrations runs database migrations from the specified directory
func (c *DatabaseConfig) RunMigrations(migrationsPath string) error {
	db, err := c.Connect()
	if err != nil {
		return fmt.Errorf("failed to connect for migrations: %w", err)
	}
	defer db.Close()

	// Create migrations table if it doesn't exist
	createMigrationsTable := `
		CREATE TABLE IF NOT EXISTS schema_migrations (
			version VARCHAR(255) PRIMARY KEY,
			applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
		)`

	if _, err := db.Exec(createMigrationsTable); err != nil {
		return fmt.Errorf("failed to create migrations table: %w", err)
	}

	// This is a placeholder for actual migration logic
	// In a real implementation, you would read migration files from migrationsPath
	// and execute them in order
	log.Printf("Migration functionality would be implemented here using files from: %s", migrationsPath)

	return nil
}

// getEnvInt gets environment variable as integer with default value
func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
	}
	return defaultValue
}

// DatabaseHealthCheck performs a health check on the database connection
func DatabaseHealthCheck(db *sql.DB) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := db.PingContext(ctx); err != nil {
		return fmt.Errorf("database ping failed: %w", err)
	}

	// Check if we can query the database
	var count int
	err := db.QueryRowContext(ctx, "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'").Scan(&count)
	if err != nil {
		return fmt.Errorf("database query failed: %w", err)
	}

	log.Printf("Database health check passed. Found %d tables in public schema", count)
	return nil
}

// GetDatabaseStats returns basic database statistics
func GetDatabaseStats(db *sql.DB) (*DatabaseStats, error) {
	stats := &DatabaseStats{}

	// Get connection pool stats
	dbStats := db.Stats()
	stats.OpenConnections = dbStats.OpenConnections
	stats.InUseConnections = dbStats.InUse
	stats.IdleConnections = dbStats.Idle

	// Get database size
	err := db.QueryRow(`
		SELECT pg_size_pretty(pg_database_size(current_database())) as size,
		       pg_database_size(current_database()) as size_bytes
	`).Scan(&stats.DatabaseSize, &stats.DatabaseSizeBytes)

	if err != nil {
		return nil, fmt.Errorf("failed to get database size: %w", err)
	}

	// Get table count
	err = db.QueryRow(`
		SELECT COUNT(*) FROM information_schema.tables
		WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
	`).Scan(&stats.TableCount)

	if err != nil {
		return nil, fmt.Errorf("failed to get table count: %w", err)
	}

	return stats, nil
}

// DatabaseStats holds database statistics
type DatabaseStats struct {
	OpenConnections   int    `json:"open_connections"`
	InUseConnections  int    `json:"in_use_connections"`
	IdleConnections   int    `json:"idle_connections"`
	DatabaseSize      string `json:"database_size"`
	DatabaseSizeBytes int64  `json:"database_size_bytes"`
	TableCount        int    `json:"table_count"`
}

// CloseDatabase closes database connection gracefully
func CloseDatabase(db *sql.DB) error {
	if db == nil {
		return nil
	}

	log.Println("Closing database connection...")
	if err := db.Close(); err != nil {
		return fmt.Errorf("failed to close database connection: %w", err)
	}

	log.Println("Database connection closed successfully")
	return nil
}
