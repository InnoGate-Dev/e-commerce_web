package config

var globalGCSConfig *GCSConfig

// InitGCSConfig initializes the global GCS configuration
func InitGCSConfig(cfg *Config) {
	globalGCSConfig = &cfg.GCS
}

// GetGCSConfig returns the global GCS configuration
func GetGCSConfig() GCSConfig {
	if globalGCSConfig == nil {
		return GCSConfig{}
	}
	return *globalGCSConfig
}
