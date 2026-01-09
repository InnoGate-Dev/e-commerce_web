package config

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/viper"
)

// Config - all configuration for the search microservice
type Config struct {
	Server        ServerConfig
	Elasticsearch ElasticsearchConfig
	Redis         RedisConfig
	Security      SecurityConfig
	Logging       LoggingConfig
}

// ServerConfig - HTTP server configuration
type ServerConfig struct {
	Port            string
	Host            string
	ReadTimeout     int
	WriteTimeout    int
	ShutdownTimeout int
}

// ElasticsearchConfig - Elasticsearch cluster configuration
type ElasticsearchConfig struct {
	URLs            []string
	Username        string
	Password        string
	MaxRetries      int
	EnableMetrics   bool
	IndexPrefix     string
	ShardCount      int
	ReplicaCount    int
}

// RedisConfig - Redis configuration for caching
type RedisConfig struct {
	Addr            string
	Password        string
	DB              int
	CacheTTL        int // in seconds
	EnableCaching   bool
}

// SecurityConfig - security configuration
type SecurityConfig struct {
	APIKey          string
	EnableAuth      bool
	AllowedOrigins  []string
}

// LoggingConfig - logging configuration
type LoggingConfig struct {
	Level  string
	Format string // json or text
}

// LoadConfig - loads configuration from environment variables and config file
func LoadConfig() (*Config, error) {
	viper.SetConfigName("config")
	viper.SetConfigType("yaml")
	viper.AddConfigPath(".")
	viper.AddConfigPath("./config")
	viper.AddConfigPath("/etc/search-service")

	// Set defaults
	setDefaults()

	// Read config file if it exists
	if err := viper.ReadInConfig(); err != nil {
		if _, ok := err.(viper.ConfigFileNotFoundError); !ok {
			return nil, fmt.Errorf("error reading config file: %w", err)
		}
		// Config file not found; using env vars and defaults
	}

	// Override with environment variables
	viper.AutomaticEnv()
	viper.SetEnvKeyReplacer(strings.NewReplacer(".", "_"))

	config := &Config{
		Server: ServerConfig{
			Port:            viper.GetString("server.port"),
			Host:            viper.GetString("server.host"),
			ReadTimeout:     viper.GetInt("server.readTimeout"),
			WriteTimeout:    viper.GetInt("server.writeTimeout"),
			ShutdownTimeout: viper.GetInt("server.shutdownTimeout"),
		},
		Elasticsearch: ElasticsearchConfig{
			URLs:          parseURLs(viper.GetString("elasticsearch.urls")),
			Username:      viper.GetString("elasticsearch.username"),
			Password:      viper.GetString("elasticsearch.password"),
			MaxRetries:    viper.GetInt("elasticsearch.maxRetries"),
			EnableMetrics: viper.GetBool("elasticsearch.enableMetrics"),
			IndexPrefix:   viper.GetString("elasticsearch.indexPrefix"),
			ShardCount:    viper.GetInt("elasticsearch.shardCount"),
			ReplicaCount:  viper.GetInt("elasticsearch.replicaCount"),
		},
		Redis: RedisConfig{
			Addr:          viper.GetString("redis.addr"),
			Password:      viper.GetString("redis.password"),
			DB:            viper.GetInt("redis.db"),
			CacheTTL:      viper.GetInt("redis.cacheTTL"),
			EnableCaching: viper.GetBool("redis.enableCaching"),
		},
		Security: SecurityConfig{
			APIKey:         viper.GetString("security.apiKey"),
			EnableAuth:     viper.GetBool("security.enableAuth"),
			AllowedOrigins: strings.Split(viper.GetString("security.allowedOrigins"), ","),
		},
		Logging: LoggingConfig{
			Level:  viper.GetString("logging.level"),
			Format: viper.GetString("logging.format"),
		},
	}

	// Validate required fields
	if err := validateConfig(config); err != nil {
		return nil, err
	}

	return config, nil
}

func setDefaults() {
	// Server defaults
	viper.SetDefault("server.port", "8081")
	viper.SetDefault("server.host", "0.0.0.0")
	viper.SetDefault("server.readTimeout", 15)
	viper.SetDefault("server.writeTimeout", 15)
	viper.SetDefault("server.shutdownTimeout", 30)

	// Elasticsearch defaults
	viper.SetDefault("elasticsearch.urls", "http://localhost:9200")
	viper.SetDefault("elasticsearch.maxRetries", 3)
	viper.SetDefault("elasticsearch.enableMetrics", true)
	viper.SetDefault("elasticsearch.indexPrefix", "ecommerce")
	viper.SetDefault("elasticsearch.shardCount", 3)
	viper.SetDefault("elasticsearch.replicaCount", 1)

	// Redis defaults
	viper.SetDefault("redis.addr", "localhost:6379")
	viper.SetDefault("redis.db", 1)
	viper.SetDefault("redis.cacheTTL", 300) // 5 minutes
	viper.SetDefault("redis.enableCaching", true)

	// Security defaults
	viper.SetDefault("security.enableAuth", true)
	viper.SetDefault("security.allowedOrigins", "http://localhost:8080,http://localhost:5173")

	// Logging defaults
	viper.SetDefault("logging.level", "info")
	viper.SetDefault("logging.format", "json")
}

func parseURLs(urlsStr string) []string {
	if urlsStr == "" {
		return []string{"http://localhost:9200"}
	}
	urls := strings.Split(urlsStr, ",")
	for i, url := range urls {
		urls[i] = strings.TrimSpace(url)
	}
	return urls
}

func validateConfig(cfg *Config) error {
	if len(cfg.Elasticsearch.URLs) == 0 {
		return fmt.Errorf("elasticsearch URLs cannot be empty")
	}

	if cfg.Security.EnableAuth && cfg.Security.APIKey == "" {
		// Try to get from environment
		apiKey := os.Getenv("SEARCH_API_KEY")
		if apiKey == "" {
			return fmt.Errorf("API key is required when authentication is enabled")
		}
		cfg.Security.APIKey = apiKey
	}

	return nil
}
