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

  cors {
    origin          = ["http://localhost:5173", "https://your-frontend-domain.com"]
    method          = ["PUT", "POST", "GET", "HEAD", "OPTIONS"]
    response_header = ["Content-Type", "x-goog-resumable", "Authorization"]
    max_age_seconds = 3600
  }

}

# Make the bucket publicly readable for profile images
resource "google_storage_bucket_iam_member" "public_read" {
  bucket = google_storage_bucket.ecom_images.name
  role   = "roles/storage.objectViewer"
  member = "allUsers"
}
