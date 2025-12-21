# Service account used by your backend (Cloud Run / Compute Engine)
resource "google_service_account" "uploader" {
  account_id   = "ecom-uploader"
  display_name = "Ecom Platform Uploader"
}

# Grant storage permissions
resource "google_project_iam_member" "uploader_storage" {
  project = var.project_id
  role    = "roles/storage.objectAdmin"
  member  = "serviceAccount:${google_service_account.uploader.email}"
}
