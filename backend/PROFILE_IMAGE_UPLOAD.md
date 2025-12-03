# Profile Image Upload System

This document describes the profile image upload functionality implemented in the e-commerce backend system.

## Overview

The profile image upload system allows users to upload, update, and manage their profile images. Images are stored locally on the server filesystem and URLs are saved to the database.

## Architecture

The system follows a clean architecture pattern with the following layers:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   HTTP Handler  │───▶│   File Service  │───▶│   File System  │
│                 │    │                 │    │                 │
│ - UploadHandler │    │ - Validation    │    │ - Local Storage │
│ - UserHandler   │    │ - File Ops      │    │ - Directory Mgmt│
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│  User Service   │───▶│  User Repository│
│                 │    │                 │
│ - Update User   │    │ - Database Ops  │
└─────────────────┘    └─────────────────┘
```

## Features

### 1. File Upload
- **Endpoint**: `POST /api/upload/profile-image`
- **Purpose**: Upload profile image to server storage
- **File Types**: JPEG, PNG, GIF, WebP
- **Size Limit**: 10MB
- **Response**: File information including URL

### 2. Profile Image Update
- **Endpoint**: `PUT /api/users/{id}/profile-image`
- **Purpose**: Update user's profile image URL in database
- **Input**: Profile image URL
- **Features**: Automatic cleanup of old images

### 3. Combined Upload & Update
- **Endpoint**: `POST /api/users/{id}/upload-profile-image`
- **Purpose**: Upload file and update user profile in one operation
- **Features**: Atomic operation with rollback on failure

### 4. File Serving
- **Endpoint**: `GET /api/uploads/profile-images/{filename}`
- **Purpose**: Serve uploaded profile images
- **Features**: Proper content-type headers, caching

### 5. File Deletion
- **Endpoint**: `DELETE /api/uploads/profile-images/{filename}`
- **Purpose**: Delete uploaded files
- **Access**: Protected route

## API Documentation

### Upload Profile Image

```http
POST /api/upload/profile-image
Content-Type: multipart/form-data

Form Data:
- profile_image: [image file]
```

**Response:**
```json
{
  "message": "Profile image uploaded successfully",
  "filename": "1703123456_uuid.jpg",
  "url": "/api/uploads/profile-images/1703123456_uuid.jpg",
  "size": 245760,
  "content_type": "image/jpeg"
}
```

### Update User Profile Image

```http
PUT /api/users/{user_id}/profile-image
Content-Type: application/json

{
  "profile_image_url": "/api/uploads/profile-images/filename.jpg"
}
```

**Response:**
```json
{
  "message": "Profile image updated successfully"
}
```

### Upload and Update (Recommended)

```http
POST /api/users/{user_id}/upload-profile-image
Content-Type: multipart/form-data

Form Data:
- profile_image: [image file]
```

**Response:**
```json
{
  "message": "Profile image uploaded and updated successfully",
  "file": {
    "filename": "1703123456_uuid.jpg",
    "url": "/api/uploads/profile-images/1703123456_uuid.jpg",
    "size": 245760,
    "content_type": "image/jpeg"
  },
  "user": {
    "id": "user-uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "profile_image": "/api/uploads/profile-images/1703123456_uuid.jpg"
  }
}
```

### Get Profile Image

```http
GET /api/uploads/profile-images/{filename}
```

**Response:** Binary image data with appropriate content-type headers.

### Delete Profile Image

```http
DELETE /api/uploads/profile-images/{filename}
```

**Response:**
```json
{
  "message": "File deleted successfully"
}
```

## File Storage

### Directory Structure
```
uploads/
└── profile-images/
    ├── 1703123456_uuid1.jpg
    ├── 1703123457_uuid2.png
    └── ...
```

### File Naming
Files are renamed using the pattern: `{timestamp}_{uuid}.{extension}`

This ensures:
- Uniqueness across uploads
- No file name conflicts
- Chronological ordering
- Original extension preservation

## Validation

### File Type Validation
- Allowed extensions: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`
- MIME type validation based on file extension
- Case-insensitive extension checking

### File Size Validation
- Maximum file size: 10MB (10,485,760 bytes)
- Validated during multipart form parsing
- Prevents memory exhaustion

### Security Measures
- File path sanitization
- Extension whitelist
- Size limits
- UUID-based filenames prevent directory traversal

## Error Handling

### Common Error Responses

**Invalid file type:**
```json
{
  "error": "invalid file type",
  "message": "Only JPEG, PNG, GIF, and WebP images are allowed",
  "code": 400
}
```

**File too large:**
```json
{
  "error": "file too large",
  "message": "File size must be less than 10 MB",
  "code": 400
}
```

**User not found:**
```json
{
  "error": "user not found",
  "message": "User not found",
  "code": 404
}
```

**File not found:**
```json
{
  "error": "file not found",
  "message": "File not found",
  "code": 404
}
```

## Database Schema

The profile image URL is stored in the `users` table:

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    password_hash VARCHAR NOT NULL,
    role VARCHAR NOT NULL,
    business_name VARCHAR,
    phone VARCHAR,
    address VARCHAR,
    profile_image VARCHAR,  -- Stores the image URL
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## Usage Examples

### Frontend JavaScript Example

```javascript
// Upload and update profile image
async function uploadProfileImage(userId, imageFile) {
    const formData = new FormData();
    formData.append('profile_image', imageFile);
    
    const response = await fetch(`/api/users/${userId}/upload-profile-image`, {
        method: 'POST',
        body: formData,
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    });
    
    if (response.ok) {
        const result = await response.json();
        console.log('Upload successful:', result);
        return result;
    } else {
        const error = await response.json();
        throw new Error(error.message);
    }
}

// Usage
const fileInput = document.getElementById('profile-image-input');
const userId = 'user-uuid-here';

fileInput.addEventListener('change', async (e) => {
    if (e.target.files.length > 0) {
        try {
            const result = await uploadProfileImage(userId, e.target.files[0]);
            // Update UI with new profile image
            document.getElementById('profile-img').src = result.file.url;
        } catch (error) {
            console.error('Upload failed:', error);
        }
    }
});
```

### curl Examples

```bash
# Upload and update profile image in one step (recommended)
curl -X POST http://localhost:8080/api/users/user-uuid/upload-profile-image \
  -F "profile_image=@/path/to/image.jpg" \
  -H "Authorization: Bearer your-jwt-token"

# Upload image separately
curl -X POST http://localhost:8080/api/upload/profile-image \
  -F "profile_image=@/path/to/image.jpg"

# Update user profile image URL
curl -X PUT http://localhost:8080/api/users/user-uuid/profile-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{"profile_image_url": "/api/uploads/profile-images/filename.jpg"}'

# Get profile image
curl http://localhost:8080/api/uploads/profile-images/filename.jpg

# Delete profile image
curl -X DELETE http://localhost:8080/api/uploads/profile-images/filename.jpg \
  -H "Authorization: Bearer your-jwt-token"
```

## Testing

A test script is provided at `test_profile_upload.sh` to test all endpoints:

```bash
# Make script executable
chmod +x test_profile_upload.sh

# Run tests (update variables in script first)
./test_profile_upload.sh
```

## Configuration

### Environment Variables
- `UPLOAD_PATH`: Base directory for file uploads (default: `./uploads`)
- `MAX_FILE_SIZE`: Maximum file size in bytes (default: `10485760` = 10MB)

### Directory Permissions
Ensure the upload directory has proper permissions:

```bash
mkdir -p uploads/profile-images
chmod 755 uploads
chmod 755 uploads/profile-images
```

## Maintenance

### File Cleanup
The `FileService` includes a cleanup method to remove old files:

```go
// Remove files older than 30 days
err := fileService.CleanupOldFiles(30)
```

Consider setting up a cron job for regular cleanup:

```bash
# Add to crontab to run cleanup weekly
0 2 * * 0 /path/to/cleanup-script.sh
```

### Monitoring
- Monitor upload directory size
- Track upload success/failure rates
- Monitor for unusual file types or sizes
- Regular backup of uploaded files

## Security Considerations

1. **File Type Validation**: Only allow specific image types
2. **Size Limits**: Prevent DoS through large file uploads
3. **Authentication**: Protect upload/update endpoints
4. **File Path Sanitization**: Prevent directory traversal
5. **Virus Scanning**: Consider adding virus scanning for uploads
6. **Rate Limiting**: Implement rate limiting for upload endpoints
7. **CORS**: Configure appropriate CORS policies

## Future Enhancements

1. **Cloud Storage Integration**: Support AWS S3, Google Cloud Storage
2. **Image Processing**: Automatic resizing and optimization
3. **CDN Integration**: Serve images through CDN
4. **Image Variants**: Generate multiple sizes (thumbnail, medium, large)
5. **Virus Scanning**: Integrate with antivirus services
6. **Audit Logging**: Track all file operations
7. **Batch Operations**: Support multiple file uploads
8. **Image Metadata**: Extract and store EXIF data