package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/meilisearch/meilisearch-go"
	"github.com/spf13/viper"
)

type Config struct {
	MeiliHost      string
	MeiliMasterKey string
	ServerPort     string
}

func loadConfig() *Config {
	viper.SetDefault("MEILI_HOST", "http://localhost:7700")
	viper.SetDefault("MEILI_MASTER_KEY", "masterKey")
	viper.SetDefault("SERVER_PORT", "8081")

	viper.AutomaticEnv()

	return &Config{
		MeiliHost:      viper.GetString("MEILI_HOST"),
		MeiliMasterKey: viper.GetString("MEILI_MASTER_KEY"),
		ServerPort:     viper.GetString("SERVER_PORT"),
	}
}

type SearchClient struct {
	client *meilisearch.Client
}

func NewSearchClient(host, key string) *SearchClient {
	client := meilisearch.NewClient(meilisearch.ClientConfig{
		Host:   host,
		APIKey: key,
	})
	return &SearchClient{client: client}
}

func main() {
	cfg := loadConfig()

	searchClient := NewSearchClient(cfg.MeiliHost, cfg.MeiliMasterKey)

	// Ensure indexes exist (optional, but good for setup)
	_, err := searchClient.client.CreateIndex(&meilisearch.IndexConfig{Uid: "shops", PrimaryKey: "id"})
	if err != nil {
		log.Printf("Warning: Failed to create shops index (might already exist): %v", err)
	}
	// Make sure we have filterable attributes for search
	_, err = searchClient.client.Index("shops").UpdateFilterableAttributes(&[]string{"id", "status", "seller_id"})
	if err != nil {
		log.Printf("Warning: Failed to update filterable attributes for shops: %v", err)
	}


	_, err = searchClient.client.CreateIndex(&meilisearch.IndexConfig{Uid: "products", PrimaryKey: "id"})
	if err != nil {
		log.Printf("Warning: Failed to create products index (might already exist): %v", err)
	}
	_, err = searchClient.client.Index("products").UpdateFilterableAttributes(&[]string{"id", "shop_id", "category_id", "price"})
	if err != nil {
		log.Printf("Warning: Failed to update filterable attributes for products: %v", err)
	}


	_, err = searchClient.client.CreateIndex(&meilisearch.IndexConfig{Uid: "requirements", PrimaryKey: "id"})
	if err != nil {
		log.Printf("Warning: Failed to create requirements index (might already exist): %v", err)
	}
	_, err = searchClient.client.Index("requirements").UpdateFilterableAttributes(&[]string{"id", "customer_id"})
	if err != nil {
		log.Printf("Warning: Failed to update filterable attributes for requirements: %v", err)
	}


	r := gin.Default()

	// Indexing Routes
	r.POST("/index/shop", func(c *gin.Context) {
		var doc map[string]interface{}
		if err := c.ShouldBindJSON(&doc); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		task, err := searchClient.client.Index("shops").AddDocuments(doc)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"taskUid": task.TaskUID})
	})

	r.POST("/index/product", func(c *gin.Context) {
		var doc map[string]interface{}
		if err := c.ShouldBindJSON(&doc); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		task, err := searchClient.client.Index("products").AddDocuments(doc)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"taskUid": task.TaskUID})
	})

	r.POST("/index/requirement", func(c *gin.Context) {
		var doc map[string]interface{}
		if err := c.ShouldBindJSON(&doc); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		task, err := searchClient.client.Index("requirements").AddDocuments(doc)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"taskUid": task.TaskUID})
	})

	// Search Routes
	r.GET("/search/shops", func(c *gin.Context) {
		query := c.Query("q")
		searchRes, err := searchClient.client.Index("shops").Search(query, &meilisearch.SearchRequest{
			Limit: 20,
		})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, searchRes)
	})

	r.GET("/search/products", func(c *gin.Context) {
		query := c.Query("q")
		searchRes, err := searchClient.client.Index("products").Search(query, &meilisearch.SearchRequest{
			Limit: 20,
		})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, searchRes)
	})

	r.GET("/search/requirements", func(c *gin.Context) {
		query := c.Query("q")
		searchRes, err := searchClient.client.Index("requirements").Search(query, &meilisearch.SearchRequest{
			Limit: 20,
		})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, searchRes)
	})

	log.Printf("Starting server on port %s", cfg.ServerPort)
	if err := r.Run(":" + cfg.ServerPort); err != nil {
		log.Fatalf("Failed to run server: %v", err)
	}
}
