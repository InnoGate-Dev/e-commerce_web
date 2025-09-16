variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP region (for resources like Cloud Run/SQL)"
  type        = string
  default     = "asia-southeast1"
}

variable "bucket_name" {
  description = "Storage bucket name"
  type        = string
  default     = "ecom-images-sri"
}
