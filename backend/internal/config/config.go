package config

import (
	"fmt"
	"log"
	"time"

	"github.com/spf13/viper"
)

type Config struct {
	Server   ServerConfig
	Database DatabaseConfig
	Redis    RedisConfig
	JWT      JWTConfig
	Email    EmailConfig
	GCS      GCSConfig
	SearchServiceURL string
	RabbitMQURL      string
	APIGatewayURL    string
}

type GCSConfig struct {
	ProjectID       string
	BucketName      string
	CredentialsPath string
}

type ServerConfig struct {
	Host         string
	Port         string
	Mode         string
	ReadTimeout  time.Duration
	WriteTimeout time.Duration
}

type DatabaseConfig struct {
	Host         string
	Port         string
	User         string
	Password     string
	DBName       string
	SSLMode      string
	MaxOpenConns int
	MaxIdleConns int
	MaxIdleTime  time.Duration
}

type RedisConfig struct {
	Host     string
	Port     string
	Password string
	DB       int
}

type JWTConfig struct {
	Secret         string
	ExpirationTime time.Duration
	RefreshTime    time.Duration
}

type EmailConfig struct {
	SMTPHost     string
	SMTPPort     int
	SMTPUsername string
	SMTPPassword string
	FromEmail    string
}

// Helper function to get string value with fallback
func getStringValue(envKey, yamlKey string) string {
	// First try environment variable
	if val := viper.GetString(envKey); val != "" {
		return val
	}
	// Then try YAML key
	return viper.GetString(yamlKey)
}

// Helper function to get int value with fallback
func getIntValue(envKey, yamlKey string) int {
	// First try environment variable
	if viper.IsSet(envKey) {
		return viper.GetInt(envKey)
	}
	// Then try YAML key
	return viper.GetInt(yamlKey)
}

// LoadConfig loads configuration from environment variables and config files
func LoadConfig() (*Config, error) {
	// Set default values
	viper.SetDefault("SERVER_HOST", "localhost")
	viper.SetDefault("server.host", "localhost")
	viper.SetDefault("SERVER_PORT", "8080")
	viper.SetDefault("server.port", "8080")
	viper.SetDefault("SERVER_MODE", "debug")
	viper.SetDefault("server.mode", "debug")
	viper.SetDefault("SERVER_READ_TIMEOUT", 30)
	viper.SetDefault("server.read_timeout", 30)
	viper.SetDefault("SERVER_WRITE_TIMEOUT", 30)
	viper.SetDefault("server.write_timeout", 30)

	viper.SetDefault("DB_HOST", "localhost")
	viper.SetDefault("database.host", "localhost")
	viper.SetDefault("DB_PORT", "5433")
	viper.SetDefault("database.port", "5433")
	viper.SetDefault("DB_SSLMODE", "disable")
	viper.SetDefault("database.sslmode", "disable")
	viper.SetDefault("DB_MAX_OPEN_CONNS", 25)
	viper.SetDefault("database.max_open_conns", 25)
	viper.SetDefault("DB_MAX_IDLE_CONNS", 25)
	viper.SetDefault("database.max_idle_conns", 25)
	viper.SetDefault("DB_MAX_IDLE_TIME", 15)
	viper.SetDefault("database.max_idle_time", 15)

	viper.SetDefault("REDIS_HOST", "localhost")
	viper.SetDefault("redis.host", "localhost")
	viper.SetDefault("REDIS_PORT", "6377")
	viper.SetDefault("redis.port", "6377")
	viper.SetDefault("REDIS_DB", 0)
	viper.SetDefault("redis.db", 0)

	viper.SetDefault("JWT_EXPIRATION_TIME", 24*60) // 24 hours in minutes
	viper.SetDefault("jwt.expiration_time", 24*60)
	viper.SetDefault("JWT_REFRESH_TIME", 7*24*60) // 7 days in minutes
	viper.SetDefault("jwt.refresh_time", 7*24*60)

	viper.SetDefault("GCS_BUCKET_NAME", "ecom-images-sri")
	viper.SetDefault("gcs.bucket_name", "ecom-images-sri")

	viper.SetDefault("SEARCH_SERVICE_URL", "http://localhost:8081")
	viper.SetDefault("search_service_url", "http://localhost:8081")

	viper.SetDefault("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
	viper.SetDefault("rabbitmq_url", "amqp://guest:guest@localhost:5672/")

	viper.SetDefault("API_GATEWAY_URL", "http://localhost:8080")
	viper.SetDefault("api_gateway_url", "http://localhost:8080")

	// Auto read from environment
	viper.AutomaticEnv()

	// Try to read from config file
	viper.SetConfigName("config")
	viper.SetConfigType("yaml")
	viper.AddConfigPath(".")
	viper.AddConfigPath("./cmd")
	viper.AddConfigPath("../cmd")

	if err := viper.ReadInConfig(); err != nil {
		log.Printf("Config file not found, using environment variables: %v", err)
	}

	config := &Config{
		Server: ServerConfig{
			Host:         getStringValue("SERVER_HOST", "server.host"),
			Port:         getStringValue("SERVER_PORT", "server.port"),
			Mode:         getStringValue("SERVER_MODE", "server.mode"),
			ReadTimeout:  time.Duration(getIntValue("SERVER_READ_TIMEOUT", "server.read_timeout")) * time.Second,
			WriteTimeout: time.Duration(getIntValue("SERVER_WRITE_TIMEOUT", "server.write_timeout")) * time.Second,
		},
		Database: DatabaseConfig{
			Host:         getStringValue("DB_HOST", "database.host"),
			Port:         getStringValue("DB_PORT", "database.port"),
			User:         getStringValue("DB_USER", "database.user"),
			Password:     getStringValue("DB_PASSWORD", "database.password"),
			DBName:       getStringValue("DB_NAME", "database.dbname"),
			SSLMode:      getStringValue("DB_SSLMODE", "database.sslmode"),
			MaxOpenConns: getIntValue("DB_MAX_OPEN_CONNS", "database.max_open_conns"),
			MaxIdleConns: getIntValue("DB_MAX_IDLE_CONNS", "database.max_idle_conns"),
			MaxIdleTime:  time.Duration(getIntValue("DB_MAX_IDLE_TIME", "database.max_idle_time")) * time.Minute,
		},
		Redis: RedisConfig{
			Host:     getStringValue("REDIS_HOST", "redis.host"),
			Port:     getStringValue("REDIS_PORT", "redis.port"),
			Password: getStringValue("REDIS_PASSWORD", "redis.password"),
			DB:       getIntValue("REDIS_DB", "redis.db"),
		},
		JWT: JWTConfig{
			Secret:         getStringValue("JWT_SECRET", "jwt.secret"),
			ExpirationTime: time.Duration(getIntValue("JWT_EXPIRATION_TIME", "jwt.expiration_time")) * time.Minute,
			RefreshTime:    time.Duration(getIntValue("JWT_REFRESH_TIME", "jwt.refresh_time")) * time.Minute,
		},
		GCS: GCSConfig{
			ProjectID:       getStringValue("GCS_PROJECT_ID", "gcs.project_id"),
			BucketName:      getStringValue("GCS_BUCKET_NAME", "gcs.bucket_name"),
			CredentialsPath: getStringValue("GCS_CREDENTIALS_PATH", "gcs.credentials_path"),
		},
		SearchServiceURL: getStringValue("SEARCH_SERVICE_URL", "search_service_url"),
		RabbitMQURL:      getStringValue("RABBITMQ_URL", "rabbitmq_url"),
		APIGatewayURL:    getStringValue("API_GATEWAY_URL", "api_gateway_url"),
	}

	// Validate required fields
	if err := validateConfig(config); err != nil {
		return nil, err
	}

	return config, nil
}

func validateConfig(config *Config) error {
	required := map[string]string{
		"database.user (DB_USER)":         config.Database.User,
		"database.password (DB_PASSWORD)": config.Database.Password,
		"database.dbname (DB_NAME)":       config.Database.DBName,
		"jwt.secret (JWT_SECRET)":         config.JWT.Secret,
		"gcs.project_id (GCS_PROJECT_ID)": config.GCS.ProjectID,
	}

	for key, value := range required {
		if value == "" {
			return fmt.Errorf("required configuration value %s is not set", key)
		}
	}

	return nil
}

// GetDSN returns the database connection string
func (c *DatabaseConfig) GetDSN() string {
	return "host=" + c.Host +
		" port=" + c.Port +
		" user=" + c.User +
		" password=" + c.Password +
		" dbname=" + c.DBName +
		" sslmode=" + c.SSLMode
}

// GetRedisAddr returns Redis connection address
func (c *RedisConfig) GetRedisAddr() string {
	return c.Host + ":" + c.Port
}

// GetSearchServiceURL returns the search service URL
func GetSearchServiceURL() string {
	if val := viper.GetString("SEARCH_SERVICE_URL"); val != "" {
		return val
	}
	return "http://search-service:8081"
}
