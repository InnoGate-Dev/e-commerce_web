-- This schema file represents the final state after all migrations
-- Used only for sqlc code generation, not for actual database migrations

-- Users table (role and business_name removed in migration 004, is_seller added in migration 005, is_admin added in migration 006)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    is_seller BOOLEAN NOT NULL DEFAULT false,
    is_admin BOOLEAN NOT NULL DEFAULT false,
    profile_image TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Category table (updated in migration 010 for hierarchy support)
CREATE TABLE category (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    image TEXT,
    parent_id UUID REFERENCES category(id) ON DELETE CASCADE,
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    category_level VARCHAR(10) NOT NULL DEFAULT 'main' CHECK (category_level IN ('main', 'sub')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT check_sub_category_has_parent CHECK (
        (category_level = 'main' AND parent_id IS NULL) OR 
        (category_level = 'sub' AND parent_id IS NOT NULL)
    ),
    CONSTRAINT check_default_category_no_creator CHECK (
        (is_default = true AND created_by IS NULL) OR
        (is_default = false AND created_by IS NOT NULL)
    )
);

-- Shops table (added in migration 004)
CREATE TABLE shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_name VARCHAR(200) NOT NULL,
    description TEXT,
    logo TEXT,
    banner TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Products table (updated in migration 004: shop_id added, price/type replaced with retail_price/wholesale_price)
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID REFERENCES users(id),
    shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category_id UUID REFERENCES category(id),
    retail_price DECIMAL(10,2),
    wholesale_price DECIMAL(10,2),
    min_order_qty INTEGER DEFAULT 1,
    stock_quantity INTEGER DEFAULT 0,
    description TEXT,
    images TEXT[], -- store URLs
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);



-- Product models table (added in migration 011)
CREATE TABLE product_models (
  model_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_name TEXT,
  model_description TEXT,
  model_retail_price DECIMAL(10,2),
  model_whole_sale DECIMAL(10,2),
  stock_quantity INTEGER DEFAULT 0,
  images TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT model_retail_price_positive CHECK (model_retail_price IS NULL OR model_retail_price >= 0),
  CONSTRAINT model_wholesale_price_positive CHECK (model_whole_sale IS NULL OR model_whole_sale >= 0)
); 

-- Product reviews
CREATE TABLE product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES users(id),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Product requirements
CREATE TABLE requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    name TEXT NOT NULL,
    description TEXT,
    quantity INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Quotations (updated in migration 023: new statuses)
CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    seller_id UUID REFERENCES users(id),
    location TEXT,
    quo_type TEXT CHECK (quo_type IN ('initial', 'custom')) NOT NULL,
    total_price DECIMAL(10,2),
    status TEXT CHECK (status IN ('pending', 'approved', 'negotiation', 'finalised', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Quotation items (updated in migration 023: added final_price)
CREATE TABLE quotation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    requested_price DECIMAL(10,2),
    offered_price DECIMAL(10,2),
    final_price DECIMAL(10,2),
    price_type VARCHAR(20) NOT NULL CHECK (price_type IN ('retail', 'wholesale')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Quotation comments
CREATE TABLE quotation_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id UUID REFERENCES quotations(id),
    user_id UUID REFERENCES users(id),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Orders (updated in migration 004: shop_id and price_type added)
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id UUID REFERENCES quotations(id),
    product_id UUID REFERENCES products(id),
    customer_id UUID REFERENCES users(id),
    seller_id UUID REFERENCES users(id),
    shop_id UUID REFERENCES shops(id),
    quantity INTEGER NOT NULL,
    total_price NUMERIC(10,2),
    price_type VARCHAR(20) CHECK (price_type IN ('retail', 'wholesale')),
    status TEXT CHECK (status IN ('pending', 'accepted', 'shipped', 'delivered', 'cancelled')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- user cart (user cart details)
CREATE TABLE user_cart(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Sessions (updated in migration 003)
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_shop_id ON products(shop_id);
CREATE INDEX idx_shops_seller_id ON shops(seller_id);
CREATE INDEX idx_shops_status ON shops(status);
CREATE INDEX idx_quotation_items_quotation_id ON quotation_items(quotation_id);
CREATE INDEX idx_quotation_items_product_id ON quotation_items(product_id);
CREATE INDEX idx_quotations_customer_id ON quotations(customer_id);
CREATE INDEX idx_quotations_seller_id ON quotations(seller_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_seller_id ON orders(seller_id);
CREATE INDEX idx_orders_shop_id ON orders(shop_id);
CREATE INDEX idx_user_cart_user_id ON user_cart(user_id);
CREATE INDEX idx_user_cart_product_id ON user_cart(product_id);

-- Category indexes (added in migration 010)
CREATE INDEX idx_category_parent_id ON category(parent_id);
CREATE INDEX idx_category_is_default ON category(is_default);
CREATE INDEX idx_category_created_by ON category(created_by);
CREATE INDEX idx_category_level ON category(category_level);
CREATE INDEX idx_category_default_level ON category(is_default, category_level);
CREATE INDEX idx_category_creator_level ON category(created_by, category_level) WHERE created_by IS NOT NULL;

-- Product models indexes (added in migration 011)
CREATE INDEX idx_product_models_product_id ON product_models(product_id);
CREATE INDEX idx_product_models_created_at ON product_models(created_at);
-- Create requirement comments table
CREATE TABLE requirement_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requirement_id UUID REFERENCES requirements(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add index for better performance
CREATE INDEX idx_requirement_comments_requirement_id ON requirement_comments(requirement_id);

-- Create requirement comment replies table
CREATE TABLE requirement_comment_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES requirement_comments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reply_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create quotation comment replies table
CREATE TABLE quotation_comment_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES quotation_comments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reply_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create product review replies table
CREATE TABLE product_review_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID REFERENCES product_reviews(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reply_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX idx_requirement_comment_replies_comment_id ON requirement_comment_replies(comment_id);
CREATE INDEX idx_quotation_comment_replies_comment_id ON quotation_comment_replies(comment_id);
CREATE INDEX idx_product_review_replies_review_id ON product_review_replies(review_id);
