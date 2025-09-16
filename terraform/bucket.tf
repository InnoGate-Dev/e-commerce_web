resource "google_storage_bucket" "ecom_images" {
  name                        = var.bucket_name
  location                    = "ASIA"
  storage_class               = "STANDARD"
  force_destroy               = true
  uniform_bucket_level_access = true

  versioning {
    enabled = true
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      age = 1095 # delete objects older than 3 years
    }
  }
}

# CORS so React frontend can upload images directly via signed URL
resource "google_storage_bucket_cors_configuration" "cors" {
  bucket = google_storage_bucket.ecom_images.name

  cors {
    origin          = ["https://your-frontend.example.com"] # replace with your frontend domain
    method          = ["PUT", "POST", "GET", "HEAD", "OPTIONS"]
    response_header = ["Content-Type", "x-goog-resumable"]
    max_age_seconds = 3600
  }
}
