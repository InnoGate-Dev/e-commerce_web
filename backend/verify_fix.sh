#!/bin/bash

# Base URL
BASE_URL="http://localhost:8083/api"
EMAIL="testuser_$(date +%s)@example.com"
PASSWORD="password123"

# 0. Register
echo "Registering new user..."
REGISTER_PAYLOAD=$(cat <<EOF
{
  "name": "Test User",
  "email": "$EMAIL",
  "password": "$PASSWORD",
  "is_seller": true
}
EOF
)

REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "$REGISTER_PAYLOAD")

echo "Register response: $REGISTER_RESPONSE"

# 1. Login
echo "Logging in..."
LOGIN_PAYLOAD=$(cat <<EOF
{
  "email": "$EMAIL",
  "password": "$PASSWORD"
}
EOF
)

LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "$LOGIN_PAYLOAD")

# Parse token
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "Login failed. Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "Login successful. Token length: ${#TOKEN}"

# 2. Create Shop
echo "Creating shop..."
SHOP_RESPONSE=$(curl -s -X POST "$BASE_URL/shops" \
  -H "Authorization: Bearer $TOKEN" \
  -F "name=Test Shop" \
  -F "description=Test Description")

SHOP_ID=$(echo $SHOP_RESPONSE | jq -r '.data.shop.id // .id')

if [ "$SHOP_ID" == "null" ] || [ -z "$SHOP_ID" ]; then
  echo "Shop creation failed. Response: $SHOP_RESPONSE"
  exit 1
fi

echo "Shop created with ID: $SHOP_ID"


# 3. Create Product (Dummy data)
echo "Creating dummy product..."
CREATE_PAYLOAD=$(cat <<EOF
{
  "shop_id": "$SHOP_ID",
  "category_id": "c1111111-1111-1111-1111-111111111111",
  "name": "Test Product for Gateway Debug",
  "description": "This is a test product",
  "retail_price": 10.00,
  "wholesale_price": 5.00,
  "min_order_qty": 1,
  "stock_quantity": 100,
  "images": ["http://example.com/image.jpg"],
  "models": []
}
EOF
)

CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "$CREATE_PAYLOAD")

# Check if response is wrapped
PRODUCT_ID=$(echo $CREATE_RESPONSE | jq -r '.data.id // .id')

if [ "$PRODUCT_ID" == "null" ] || [ -z "$PRODUCT_ID" ]; then
  echo "Product creation failed. Response: $CREATE_RESPONSE"
  exit 1
fi

echo "Product created with ID: $PRODUCT_ID"

# 4. Delete Product
echo "Deleting product..."
DELETE_RESPONSE=$(curl -s -X DELETE "$BASE_URL/products/$PRODUCT_ID" \
  -H "Authorization: Bearer $TOKEN")

echo "Delete response: $DELETE_RESPONSE"
