-- Sample data seeding script for e-commerce platform
-- Updated to match current schema

-- Clear existing data (be careful in production!)
TRUNCATE TABLE quotation_comments CASCADE;
TRUNCATE TABLE requirement_comments CASCADE;
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE product_reviews CASCADE;
TRUNCATE TABLE quotation_items CASCADE;
TRUNCATE TABLE quotations CASCADE;
TRUNCATE TABLE requirements CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE category CASCADE;
TRUNCATE TABLE users CASCADE;

-- Insert sample users with bcrypt hashed password "password123"
INSERT INTO users (id, name, email, password_hash, phone, address, profile_image, is_seller, is_admin, created_at, updated_at) VALUES
-- Admin user
('11111111-1111-1111-1111-111111111111', 'Admin User', 'admin@ecommerce.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0001', '123 Admin Street, Admin City, AC 12345', 'https://i.pravatar.cc/150?img=1', false, true, NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 day'),

-- Seller users (is_seller = true, is_admin = false)
('22222222-2222-2222-2222-222222222222', 'John Electronics', 'john@techstore.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0002', '456 Business Ave, Tech City, TC 12346', 'https://i.pravatar.cc/150?img=12', true, false, NOW() - INTERVAL '80 days', NOW() - INTERVAL '2 days'),
('33333333-3333-3333-3333-333333333333', 'Sarah Fashion', 'sarah@fashionhouse.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0003', '789 Fashion Blvd, Style City, SC 12347', 'https://i.pravatar.cc/150?img=5', true, false, NOW() - INTERVAL '70 days', NOW() - INTERVAL '3 days'),
('44444444-4444-4444-4444-444444444444', 'Mike Home Goods', 'mike@homegoods.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0004', '321 Home Street, Garden City, GC 12348', 'https://i.pravatar.cc/150?img=13', true, false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '4 days'),
('55555555-5555-5555-5555-555555555555', 'Emily Beauty', 'emily@beautysupply.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0005', '654 Beauty Lane, Glow City, GL 12349', 'https://i.pravatar.cc/150?img=9', true, false, NOW() - INTERVAL '50 days', NOW() - INTERVAL '5 days'),
('66666666-6666-6666-6666-666666666666', 'David Sports', 'david@sportsworld.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0006', '987 Sports Drive, Athletic City, AC 12350', 'https://i.pravatar.cc/150?img=14', true, false, NOW() - INTERVAL '40 days', NOW() - INTERVAL '6 days'),

-- Customer users (is_seller = false, is_admin = false)
('77777777-7777-7777-7777-777777777777', 'Alice Johnson', 'alice@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0007', '111 Customer St, Buyer City, BC 12351', 'https://i.pravatar.cc/150?img=10', false, false, NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 hour'),
('88888888-8888-8888-8888-888888888888', 'Bob Smith', 'bob@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0008', '222 Shopper Ave, Purchase City, PC 12352', 'https://i.pravatar.cc/150?img=11', false, false, NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 hours'),
('99999999-9999-9999-9999-999999999999', 'Carol Wilson', 'carol@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0009', '333 Buyer Blvd, Consumer City, CC 12353', 'https://i.pravatar.cc/150?img=20', false, false, NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 hours'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Daniel Brown', 'daniel@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0010', '444 Client Circle, Order City, OC 12354', 'https://i.pravatar.cc/150?img=15', false, false, NOW() - INTERVAL '15 days', NOW() - INTERVAL '4 hours'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Eva Martinez', 'eva@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0011', '555 Patron Place, Market City, MC 12355', 'https://i.pravatar.cc/150?img=27', false, false, NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 hours'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Frank Davis', 'frank@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye', '+1-555-0012', '666 Guest Grove, Shop City, SC 12356', NULL, false, false, NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 hours');

-- Insert sample categories
INSERT INTO category (id, name, image, is_default, category_level, created_at, updated_at) VALUES
('c1111111-1111-1111-1111-111111111111', 'Electronics', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', true, 'main', NOW(), NOW()),
('c2222222-2222-2222-2222-222222222222', 'Clothing & Fashion', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', true, 'main', NOW(), NOW()),
('c3333333-3333-3333-3333-333333333333', 'Home & Garden', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400', true, 'main', NOW(), NOW()),
('c4444444-4444-4444-4444-444444444444', 'Health & Beauty', 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400', true, 'main', NOW(), NOW()),
('c5555555-5555-5555-5555-555555555555', 'Sports & Outdoors', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400', true, 'main', NOW(), NOW()),
('c6666666-6666-6666-6666-666666666666', 'Books & Media', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400', true, 'main', NOW(), NOW()),
('c7777777-7777-7777-7777-777777777777', 'Automotive', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400', true, 'main', NOW(), NOW()),
('c8888888-8888-8888-8888-888888888888', 'Food & Beverages', 'https://images.unsplash.com/photo-1506617420156-8e4536971650?w=400', true, 'main', NOW(), NOW());

-- Insert sample products
INSERT INTO products (id, seller_id, name, category_id, retail_price, wholesale_price, min_order_qty, stock_quantity, description, images, created_at, updated_at) VALUES
-- Electronics
('10000001-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Wireless Bluetooth Headphones', 'c1111111-1111-1111-1111-111111111111', 89.99, 75.99, 1, 150, 'High-quality wireless headphones with noise cancellation', ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400'], NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day'),
('10000002-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Smartphone Stand', 'c1111111-1111-1111-1111-111111111111', 19.99, 12.99, 10, 500, 'Adjustable smartphone stand for desk use', ARRAY['https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400'], NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 days'),
('10000003-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'USB-C Cable 3ft', 'c1111111-1111-1111-1111-111111111111', 12.99, 9.99, 50, 1000, 'High-speed USB-C charging cable', ARRAY['https://images.unsplash.com/photo-1589739900243-c0238e12fc59?w=400'], NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 days'),

-- Clothing & Fashion
('10000004-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 'Cotton T-Shirt', 'c2222222-2222-2222-2222-222222222222', 24.99, NULL, 1, 300, 'Comfortable 100% cotton t-shirt in various colors', ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400'], NOW() - INTERVAL '28 days', NOW() - INTERVAL '4 days'),
('10000005-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'Denim Jeans', 'c2222222-2222-2222-2222-222222222222', 79.99, NULL, 1, 200, 'Classic fit denim jeans, premium quality', ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'], NOW() - INTERVAL '22 days', NOW() - INTERVAL '5 days'),
('10000006-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333', 'Summer Dress', 'c2222222-2222-2222-2222-222222222222', 49.99, 39.99, 5, 100, 'Elegant summer dress for casual occasions', ARRAY['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400', 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400'], NOW() - INTERVAL '18 days', NOW() - INTERVAL '6 days'),

-- Home & Garden
('10000007-7777-7777-7777-777777777777', '44444444-4444-4444-4444-444444444444', 'Indoor Plant Pot', 'c3333333-3333-3333-3333-333333333333', 24.99, 19.99, 20, 400, 'Ceramic plant pot with drainage holes', ARRAY['https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400'], NOW() - INTERVAL '26 days', NOW() - INTERVAL '7 days'),
('10000008-8888-8888-8888-888888888888', '44444444-4444-4444-4444-444444444444', 'LED Table Lamp', 'c3333333-3333-3333-3333-333333333333', 39.99, 32.99, 1, 75, 'Modern LED table lamp with dimmer', ARRAY['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400'], NOW() - INTERVAL '15 days', NOW() - INTERVAL '8 days'),

-- Health & Beauty
('10000009-9999-9999-9999-999999999999', '55555555-5555-5555-5555-555555555555', 'Face Moisturizer', 'c4444444-4444-4444-4444-444444444444', 29.99, NULL, 1, 250, 'Hydrating face moisturizer for all skin types', ARRAY['https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400'], NOW() - INTERVAL '12 days', NOW() - INTERVAL '9 days'),
('1000000a-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'Vitamin C Serum', 'c4444444-4444-4444-4444-444444444444', 45.99, NULL, 1, 180, 'Anti-aging vitamin C serum', ARRAY['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400'], NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),

-- Sports & Outdoors
('1000000b-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '66666666-6666-6666-6666-666666666666', 'Yoga Mat', 'c5555555-5555-5555-5555-555555555555', 34.99, 28.99, 1, 120, 'Non-slip yoga mat with carrying strap', ARRAY['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400'], NOW() - INTERVAL '8 days', NOW() - INTERVAL '11 days'),
('1000000c-cccc-cccc-cccc-cccccccccccc', '66666666-6666-6666-6666-666666666666', 'Water Bottle', 'c5555555-5555-5555-5555-555555555555', 22.99, 18.99, 25, 600, 'Insulated stainless steel water bottle', ARRAY['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400'], NOW() - INTERVAL '6 days', NOW() - INTERVAL '12 days');

-- Insert sample product reviews
INSERT INTO product_reviews (id, product_id, customer_id, rating, comment, created_at, updated_at) VALUES
('20000001-1111-1111-1111-111111111111', '10000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 5, 'Amazing sound quality! Very comfortable for long listening sessions.', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
('20000002-2222-2222-2222-222222222222', '10000001-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 4, 'Good headphones, but the battery life could be better.', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),
('20000003-3333-3333-3333-333333333333', '10000004-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', 5, 'Perfect fit and very comfortable. Great quality cotton.', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
('20000004-4444-4444-4444-444444444444', '10000007-7777-7777-7777-777777777777', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 4, 'Nice plant pot, good size and quality. Fast shipping.', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
('20000005-5555-5555-5555-555555555555', '10000009-9999-9999-9999-999999999999', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 5, 'Love this moisturizer! Makes my skin feel so soft.', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('20000006-6666-6666-6666-666666666666', '1000000b-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 4, 'Good yoga mat, non-slip surface works well.', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

-- Insert sample requirements
INSERT INTO requirements (id, customer_id, name, description, quantity, priority, created_at, updated_at) VALUES
('30000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Bulk Office Chairs', 'Looking for ergonomic office chairs for our new office space in New York. Need good back support and adjustable height.', 50, 'high', NOW() - INTERVAL '15 days', NOW() - INTERVAL '1 day'),
('30000002-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', 'Custom T-Shirts', 'Need custom printed t-shirts for company event in Los Angeles. Various sizes and colors.', 200, 'medium', NOW() - INTERVAL '12 days', NOW() - INTERVAL '2 days'),
('30000003-3333-3333-3333-333333333333', '99999999-9999-9999-9999-999999999999', 'Organic Skincare Products', 'Looking for organic, cruelty-free skincare products for retail store in Chicago.', NULL, 'low', NOW() - INTERVAL '8 days', NOW() - INTERVAL '3 days'),
('30000004-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Fitness Equipment', 'Need gym equipment for home setup in Houston: dumbbells, bench, resistance bands.', 1, 'medium', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days');

-- Insert sample quotations
INSERT INTO quotations (id, customer_id, seller_id, location, quo_type, total_price, status, created_at, updated_at) VALUES
('40000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 'New York, NY', 'initial', 179.98, 'accepted', NOW() - INTERVAL '7 days', NOW() - INTERVAL '1 day'),
('40000002-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'Los Angeles, CA', 'custom', 649.50, 'offered', NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 hours'),
('40000003-3333-3333-3333-333333333333', '99999999-9999-9999-9999-999999999999', '55555555-5555-5555-5555-555555555555', 'Chicago, IL', 'custom', 709.80, 'accepted', NOW() - INTERVAL '3 days', NOW() - INTERVAL '12 hours'),
('40000004-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '66666666-6666-6666-6666-666666666666', 'Houston, TX', 'initial', 34.99, 'accepted', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 hours');

-- Insert quotation items
INSERT INTO quotation_items (id, quotation_id, product_id, quantity, requested_price, offered_price, price_type, created_at, updated_at) VALUES
('50000001-1111-1111-1111-111111111111', '40000001-1111-1111-1111-111111111111', '10000001-1111-1111-1111-111111111111', 2, NULL, 89.99, 'retail', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'),
('50000002-2222-2222-2222-222222222222', '40000002-2222-2222-2222-222222222222', '10000002-2222-2222-2222-222222222222', 50, NULL, 12.99, 'wholesale', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
('50000003-3333-3333-3333-333333333333', '40000003-3333-3333-3333-333333333333', '10000009-9999-9999-9999-999999999999', 10, NULL, 299.90, 'retail', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('50000004-4444-4444-4444-444444444444', '40000003-3333-3333-3333-333333333333', '1000000a-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 10, NULL, 45.99, 'retail', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('50000005-5555-5555-5555-555555555555', '40000004-4444-4444-4444-444444444444', '1000000b-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 1, NULL, 34.99, 'retail', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day');

-- Insert sample quotation comments
INSERT INTO quotation_comments (id, quotation_id, user_id, comment, created_at) VALUES
('60000001-1111-1111-1111-111111111111', '40000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Can you offer a discount for buying 2 units?', NOW() - INTERVAL '6 days'),
('60000002-2222-2222-2222-222222222222', '40000001-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Yes, I can offer 10% discount for 2 units. Updated price: $179.98', NOW() - INTERVAL '6 days' + INTERVAL '2 hours'),
('60000003-3333-3333-3333-333333333333', '40000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Perfect! I accept this offer.', NOW() - INTERVAL '5 days'),
('60000004-4444-4444-4444-444444444444', '40000002-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', 'Could you include free shipping for this bulk order?', NOW() - INTERVAL '4 days'),
('60000005-5555-5555-5555-555555555555', '40000002-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Free shipping is included for orders over $500.', NOW() - INTERVAL '4 days' + INTERVAL '1 hour');

-- Insert sample orders
INSERT INTO orders (id, quotation_id, product_id, customer_id, seller_id, quantity, total_price, status, created_at, updated_at) VALUES
('70000001-1111-1111-1111-111111111111', '40000001-1111-1111-1111-111111111111', '10000001-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 2, 179.98, 'delivered', NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'),
('70000002-2222-2222-2222-222222222222', '40000004-4444-4444-4444-444444444444', '1000000b-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '66666666-6666-6666-6666-666666666666', 1, 34.99, 'shipped', NOW() - INTERVAL '12 hours', NOW() - INTERVAL '2 hours'),
('70000003-3333-3333-3333-333333333333', NULL, '10000004-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', '33333333-3333-3333-3333-333333333333', 3, 74.97, 'accepted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'),
('70000004-4444-4444-4444-444444444444', '40000003-3333-3333-3333-333333333333', '10000009-9999-9999-9999-999999999999', '99999999-9999-9999-9999-999999999999', '55555555-5555-5555-5555-555555555555', 10, 299.90, 'pending', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '1 hour');

-- Show summary of inserted data
DO $$
DECLARE
    category_count INT;
    user_count INT;
    product_count INT;
    review_count INT;
    requirement_count INT;
    quotation_count INT;
    quotation_item_count INT;
    quotation_comment_count INT;
    order_count INT;
BEGIN
    SELECT COUNT(*) INTO category_count FROM category;
    SELECT COUNT(*) INTO user_count FROM users;
    SELECT COUNT(*) INTO product_count FROM products;
    SELECT COUNT(*) INTO review_count FROM product_reviews;
    SELECT COUNT(*) INTO requirement_count FROM requirements;
    SELECT COUNT(*) INTO quotation_count FROM quotations;
    SELECT COUNT(*) INTO quotation_item_count FROM quotation_items;
    SELECT COUNT(*) INTO quotation_comment_count FROM quotation_comments;
    SELECT COUNT(*) INTO order_count FROM orders;
    
    RAISE NOTICE '=== DATA SEEDING COMPLETE ===';
    RAISE NOTICE 'Inserted:';
    RAISE NOTICE '- % categories', category_count;
    RAISE NOTICE '- % users (1 admin, 5 sellers, 6 customers)', user_count;
    RAISE NOTICE '- % products', product_count;
    RAISE NOTICE '- % reviews', review_count;
    RAISE NOTICE '- % requirements', requirement_count;
    RAISE NOTICE '- % quotations', quotation_count;
    RAISE NOTICE '- % quotation items', quotation_item_count;
    RAISE NOTICE '- % quotation comments', quotation_comment_count;
    RAISE NOTICE '- % orders', order_count;
    RAISE NOTICE '================================';
    RAISE NOTICE ' ';
    RAISE NOTICE 'Test Credentials (password: password123):';
    RAISE NOTICE '  Admin:    admin@ecommerce.com';
    RAISE NOTICE '  Seller:   john@techstore.com';
    RAISE NOTICE '  Customer: alice@example.com';
    RAISE NOTICE '================================';
END $$;
