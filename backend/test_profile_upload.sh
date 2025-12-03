#!/bin/bash

# Test script for profile image upload functionality
# This script demonstrates how to use the profile image upload endpoints

BASE_URL="http://localhost:8080/api"
TEST_USER_ID="00000000-0000-0000-0000-000000000001"  # Replace with actual user ID
TEST_IMAGE="test_profile.jpg"  # Replace with actual test image path

echo "=== Profile Image Upload Test Script ==="
echo "Base URL: $BASE_URL"
echo "Test User ID: $TEST_USER_ID"
echo "Test Image: $TEST_IMAGE"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if image file exists
check_test_image() {
    if [ ! -f "$TEST_IMAGE" ]; then
        echo -e "${RED}Error: Test image '$TEST_IMAGE' not found!${NC}"
        echo -e "${YELLOW}Please create a test image or update the TEST_IMAGE variable in this script.${NC}"
        echo ""
        echo "You can create a test image using ImageMagick:"
        echo "  convert -size 200x200 xc:lightblue -pointsize 30 -gravity center -annotate +0+0 'TEST' test_profile.jpg"
        echo ""
        echo "Or download a test image:"
        echo "  curl -o test_profile.jpg https://via.placeholder.com/200x200/lightblue/000000?text=TEST"
        exit 1
    fi
}

# Function to make HTTP requests and display results
make_request() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4

    echo -e "${BLUE}Testing: $description${NC}"
    echo "Request: $method $endpoint"

    if [ "$method" = "POST" ] && [ -n "$data" ]; then
        response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X "$method" "$BASE_URL$endpoint" $data)
    else
        response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X "$method" "$BASE_URL$endpoint")
    fi

    # Extract HTTP status and body
    http_status=$(echo "$response" | tail -n1 | sed 's/HTTP_STATUS://')
    response_body=$(echo "$response" | sed '$d')

    echo "HTTP Status: $http_status"

    if [ "$http_status" -ge 200 ] && [ "$http_status" -lt 300 ]; then
        echo -e "${GREEN}✓ Success${NC}"
        echo "Response:"
        echo "$response_body" | python3 -m json.tool 2>/dev/null || echo "$response_body"
    else
        echo -e "${RED}✗ Failed${NC}"
        echo "Response:"
        echo "$response_body" | python3 -m json.tool 2>/dev/null || echo "$response_body"
    fi

    echo ""
    echo "----------------------------------------"
    echo ""
}

# Check if test image exists
check_test_image

echo -e "${YELLOW}Starting profile image upload tests...${NC}"
echo ""

# Test 1: Upload profile image only (separate upload)
echo -e "${BLUE}Test 1: Upload profile image (separate endpoint)${NC}"
make_request "POST" "/upload/profile-image" "-F 'profile_image=@$TEST_IMAGE'" "Upload profile image to storage"

# Extract filename from response for next test (this is a simplified extraction)
# In a real script, you'd parse the JSON response properly
UPLOADED_FILENAME=$(curl -s -X POST "$BASE_URL/upload/profile-image" -F "profile_image=@$TEST_IMAGE" | grep -o '"filename":"[^"]*"' | cut -d'"' -f4)

if [ -n "$UPLOADED_FILENAME" ]; then
    echo -e "${GREEN}Extracted filename: $UPLOADED_FILENAME${NC}"

    # Test 2: Update user profile image URL
    echo -e "${BLUE}Test 2: Update user profile image URL${NC}"
    PROFILE_IMAGE_URL="/api/uploads/profile-images/$UPLOADED_FILENAME"
    make_request "PUT" "/users/$TEST_USER_ID/profile-image" "-H 'Content-Type: application/json' -d '{\"profile_image_url\":\"$PROFILE_IMAGE_URL\"}'" "Update user profile image URL"

    # Test 3: Get uploaded file
    echo -e "${BLUE}Test 3: Retrieve uploaded profile image${NC}"
    make_request "GET" "/uploads/profile-images/$UPLOADED_FILENAME" "" "Retrieve uploaded profile image file"
fi

# Test 4: Upload and update in one step (recommended approach)
echo -e "${BLUE}Test 4: Upload and update profile image in one step${NC}"
make_request "POST" "/users/$TEST_USER_ID/upload-profile-image" "-F 'profile_image=@$TEST_IMAGE'" "Upload and update profile image in one step"

# Test 5: Get user to verify profile image was updated
echo -e "${BLUE}Test 5: Get user to verify profile image${NC}"
make_request "GET" "/users/$TEST_USER_ID" "" "Get user details to verify profile image"

# Test 6: Test error cases
echo -e "${BLUE}Test 6: Test error cases${NC}"

# Test invalid file type
echo "Creating invalid file type test..."
echo "This is not an image" > test_invalid.txt
make_request "POST" "/upload/profile-image" "-F 'profile_image=@test_invalid.txt'" "Upload invalid file type (should fail)"
rm -f test_invalid.txt

# Test missing file
make_request "POST" "/upload/profile-image" "" "Upload with no file (should fail)"

# Test invalid user ID
make_request "POST" "/users/invalid-uuid/upload-profile-image" "-F 'profile_image=@$TEST_IMAGE'" "Upload with invalid user ID (should fail)"

echo -e "${GREEN}=== All tests completed! ===${NC}"
echo ""
echo -e "${YELLOW}Usage Examples:${NC}"
echo ""
echo "1. Upload profile image separately:"
echo "   curl -X POST $BASE_URL/upload/profile-image -F 'profile_image=@image.jpg'"
echo ""
echo "2. Update user profile image URL:"
echo "   curl -X PUT $BASE_URL/users/USER_ID/profile-image \\"
echo "        -H 'Content-Type: application/json' \\"
echo "        -d '{\"profile_image_url\":\"/api/uploads/profile-images/filename.jpg\"}'"
echo ""
echo "3. Upload and update in one step (recommended):"
echo "   curl -X POST $BASE_URL/users/USER_ID/upload-profile-image -F 'profile_image=@image.jpg'"
echo ""
echo "4. Get uploaded image:"
echo "   curl $BASE_URL/uploads/profile-images/filename.jpg"
echo ""
echo "5. Delete uploaded image:"
echo "   curl -X DELETE $BASE_URL/uploads/profile-images/filename.jpg"
