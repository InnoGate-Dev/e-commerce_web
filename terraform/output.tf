output "bucket_name" {
  value = google_storage_bucket.ecom_images.name
}

output "uploader_service_account_email" {
  value = google_service_account.uploader.email
}
