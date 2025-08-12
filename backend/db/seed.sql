-- Sample data seeding script for e-commerce platform
-- This script provides realistic test data for development and testing

-- Clear existing data (be careful in production!)
TRUNCATE TABLE quotation_comments CASCADE;
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE product_reviews CASCADE;
TRUNCATE TABLE quotations CASCADE;
TRUNCATE TABLE requirements CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE category CASCADE;
TRUNCATE TABLE users CASCADE;

-- Insert sample categories
INSERT INTO category (name, images, created_at, updated_at) VALUES
('Electronics', ARRAY['https://example.com/images/electronics.jpg', 'https://example.com/images/electronics2.jpg'], NOW(), NOW()),
('Clothing & Fashion', ARRAY['https://example.com/images/fashion.jpg'], NOW(), NOW()),
('Home & Garden', ARRAY['https://example.com/images/home.jpg'], NOW(), NOW()),
('Health & Beauty', ARRAY['https://example.com/images/beauty.jpg'], NOW(), NOW()),
('Sports & Outdoors', ARRAY['https://example.com/images/sports.jpg'], NOW(), NOW()),
('Books & Media', ARRAY['https://example.com/images/books.jpg'], NOW(), NOW()),
('Automotive', ARRAY['https://example.com/images/automotive.jpg'], NOW(), NOW()),
('Food & Beverages', ARRAY['https://example.com/images/food.jpg'], NOW(), NOW());

-- Insert sample users
INSERT INTO users (id, name, email, password_hash, role, business_name, phone, address, profile_image, created_at, updated_at) VALUES
-- Admin users
('11111111-1111-1111-1111-111111111111', 'Admin User', 'admin@ecommerce.com', '$2a$10$example_hash_admin', 'admin', NULL, '+1-555-0001', '123 Admin Street, Admin City, AC 12345', 'https://example.com/profiles/admin.jpg', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 day'),

-- Seller users
('22222222-2222-2222-2222-222222222222', 'John Electronics', 'john@techstore.com', '$2a$10$example_hash_john', 'seller', 'Tech Store Inc.', '+1-555-0002', '456 Business Ave, Tech City, TC 12346', 'https://example.com/profiles/john.jpg', NOW() - INTERVAL '80 days', NOW() - INTERVAL '2 days'),
('33333333-3333-3333-3333-333333333333', 'Sarah Fashion', 'sarah@fashionhouse.com', '$2a$10$example_hash_sarah', 'seller', 'Fashion House LLC', '+1-555-0003', '789 Fashion Blvd, Style City, SC 12347', 'https://example.com/profiles/sarah.jpg', NOW() - INTERVAL '70 days', NOW() - INTERVAL '3 days'),
('44444444-4444-4444-4444-444444444444', 'Mike Home Goods', 'mike@homegoods.com', '$2a$10$example_hash_mike', 'seller', 'Home Goods Co.', '+1-555-0004', '321 Home Street, Garden City, GC 12348', 'https://example.com/profiles/mike.jpg', NOW() - INTERVAL '60 days', NOW() - INTERVAL '4 days'),
('55555555-5555-5555-5555-555555555555', 'Emily Beauty', 'emily@beautysupply.com', '$2a$10$example_hash_emily', 'seller', 'Beauty Supply Store', '+1-555-0005', '654 Beauty Lane, Glow City, GL 12349', 'https://example.com/profiles/emily.jpg', NOW() - INTERVAL '50 days', NOW() - INTERVAL '5 days'),
('66666666-6666-6666-6666-666666666666', 'David Sports', 'david@sportsworld.com', '$2a$10$example_hash_david', 'seller', 'Sports World Inc.', '+1-555-0006', '987 Sports Drive, Athletic City, AC 12350', 'https://example.com/profiles/david.jpg', NOW() - INTERVAL '40 days', NOW() - INTERVAL '6 days'),

-- Customer users
('77777777-7777-7777-7777-777777777777', 'Alice Johnson', 'alice@example.com', '$2a$10$example_hash_alice', 'customer', NULL, '+1-555-0007', '111 Customer St, Buyer City, BC 12351', 'https://example.com/profiles/alice.jpg', NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 hour'),
('88888888-8888-8888-8888-888888888888', 'Bob Smith', 'bob@example.com', '$2a$10$example_hash_bob', 'customer', NULL, '+1-555-0008', '222 Shopper Ave, Purchase City, PC 12352', 'https://example.com/profiles/bob.jpg', NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 hours'),
('99999999-9999-9999-9999-999999999999', 'Carol Wilson', 'carol@example.com', '$2a$10$example_hash_carol', 'customer', NULL, '+1-555-0009', '333 Buyer Blvd, Consumer City, CC 12353', 'https://example.com/profiles/carol.jpg', NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 hours'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Daniel Brown', 'daniel@example.com', '$2a$10$example_hash_daniel', 'customer', NULL, '+1-555-0010', '444 Client Circle, Order City, OC 12354', 'https://example.com/profiles/daniel.jpg', NOW() - INTERVAL '15 days', NOW() - INTERVAL '4 hours'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Eva Martinez', 'eva@example.com', '$2a$10$example_hash_eva', 'customer', NULL, '+1-555-0011', '555 Patron Place, Market City, MC 12355', 'https://example.com/profiles/eva.jpg', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 hours'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Frank Davis', 'frank@example.com', '$2a$10$example_hash_frank', 'customer', NULL, '+1-555-0012', '666 Guest Grove, Shop City, SC 12356', NULL, NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 hours');

-- Insert sample products
INSERT INTO products (id, seller_id, name, category_id, price, min_order_qty, type, description, images, created_at, updated_at) VALUES
-- Electronics (category 1)
('p1111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Wireless Bluetooth Headphones', 1, 89.99, 1, 'both', 'High-quality wireless headphones with noise cancellation', ARRAY['https://example.com/products/headphones1.jpg', 'https://example.com/products/headphones2.jpg'], NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day'),
('p2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Smartphone Stand', 1, 15.99, 10, 'wholesale', 'Adjustable smartphone stand for desk use', ARRAY['https://example.com/products/stand1.jpg'], NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 days'),
('p3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'USB-C Cable 3ft', 1, 9.99, 50, 'wholesale', 'High-speed USB-C charging cable', ARRAY['https://example.com/products/cable1.jpg'], NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 days'),

-- Clothing & Fashion (category 2)
('p4444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 'Cotton T-Shirt', 2, 24.99, 1, 'retail', 'Comfortable 100% cotton t-shirt in various colors', ARRAY['https://example.com/products/tshirt1.jpg', 'https://example.com/products/tshirt2.jpg'], NOW() - INTERVAL '28 days', NOW() - INTERVAL '4 days'),
('p5555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'Denim Jeans', 2, 79.99, 1, 'retail', 'Classic fit denim jeans, premium quality', ARRAY['https://example.com/products/jeans1.jpg'], NOW() - INTERVAL '22 days', NOW() - INTERVAL '5 days'),
('p6666666-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333', 'Summer Dress', 2, 49.99, 5, 'both', 'Elegant summer dress for casual occasions', ARRAY['https://example.com/products/dress1.jpg', 'https://example.com/products/dress2.jpg'], NOW() - INTERVAL '18 days', NOW() - INTERVAL '6 days'),

-- Home & Garden (category 3)
('p7777777-7777-7777-7777-777777777777', '44444444-4444-4444-4444-444444444444', 'Indoor Plant Pot', 3, 19.99, 20, 'wholesale', 'Ceramic plant pot with drainage holes', ARRAY['https://example.com/products/pot1.jpg'], NOW() - INTERVAL '26 days', NOW() - INTERVAL '7 days'),
('p8888888-8888-8888-8888-888888888888', '44444444-4444-4444-4444-444444444444', 'LED Table Lamp', 3, 39.99, 1, 'both', 'Modern LED table lamp with dimmer', ARRAY['https://example.com/products/lamp1.jpg', 'https://example.com/products/lamp2.jpg'], NOW() - INTERVAL '15 days', NOW() - INTERVAL '8 days'),

-- Health & Beauty (category 4)
('p9999999-9999-9999-9999-999999999999', '55555555-5555-5555-5555-555555555555', 'Face Moisturizer', 4, 29.99, 1, 'retail', 'Hydrating face moisturizer for all skin types', ARRAY['https://example.com/products/moisturizer1.jpg'], NOW() - INTERVAL '12 days', NOW() - INTERVAL '9 days'),
('paaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'Vitamin C Serum', 4, 45.99, 1, 'retail', 'Anti-aging vitamin C serum', ARRAY['https://example.com/products/serum1.jpg', 'https://example.com/products/serum2.jpg'], NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),

-- Sports & Outdoors (category 5)
('pbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '66666666-6666-6666-6666-666666666666', 'Yoga Mat', 5, 34.99, 1, 'both', 'Non-slip yoga mat with carrying strap', ARRAY['https://example.com/products/yogamat1.jpg'], NOW() - INTERVAL '8 days', NOW() - INTERVAL '11 days'),
('pcccccc-cccc-cccc-cccc-cccccccccccc', '66666666-6666-6666-6666-666666666666', 'Water Bottle', 5, 18.99, 25, 'wholesale', 'Insulated stainless steel water bottle', ARRAY['https://example.com/products/bottle1.jpg', 'https://example.com/products/bottle2.jpg'], NOW() - INTERVAL '6 days', NOW() - INTERVAL '12 days');

-- Insert sample product reviews
INSERT INTO product_reviews (id, product_id, customer_id, rating, comment, created_at, updated_at) VALUES
('r1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 5, 'Amazing sound quality! Very comfortable for long listening sessions.', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
('r2222222-2222-2222-2222-222222222222', 'p1111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 4, 'Good headphones, but the battery life could be better.', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),
('r3333333-3333-3333-3333-333333333333', 'p4444444-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', 5, 'Perfect fit and very comfortable. Great quality cotton.', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
('r4444444-4444-4444-4444-444444444444', 'p7777777-7777-7777-7777-777777777777', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 4, 'Nice plant pot, good size and quality. Fast shipping.', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
('r5555555-5555-5555-5555-555555555555', 'p9999999-9999-9999-9999-999999999999', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 5, 'Love this moisturizer! Makes my skin feel so soft.', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('r6666666-6666-6666-6666-666666666666', 'pbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 4, 'Good yoga mat, non-slip surface works well.', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

-- Insert sample requirements
INSERT INTO requirements (id, customer_id, name, description, quantity, location, created_at, updated_at) VALUES
('req11111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Bulk Office Chairs', 'Looking for ergonomic office chairs for our new office space. Need good back support and adjustable height.', 50, 'New York, NY', NOW() - INTERVAL '15 days', NOW() - INTERVAL '1 day'),
('req22222-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', 'Custom T-Shirts', 'Need custom printed t-shirts for company event. Various sizes and colors.', 200, 'Los Angeles, CA', NOW() - INTERVAL '12 days', NOW() - INTERVAL '2 days'),
('req33333-3333-3333-3333-333333333333', '99999999-9999-9999-9999-999999999999', 'Organic Skincare Products', 'Looking for organic, cruelty-free skincare products for retail store.', NULL, 'Chicago, IL', NOW() - INTERVAL '8 days', NOW() - INTERVAL '3 days'),
('req44444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Fitness Equipment', 'Need gym equipment for home setup: dumbbells, bench, resistance bands.', 1, 'Houston, TX', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days');

-- Insert sample quotations
INSERT INTO quotations (id, product_id, customer_id, seller_id, quantity, location, quo_type, price, status, created_at, updated_at) VALUES
('q1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 2, 'New York, NY', 'initial', 179.98, 'accepted', NOW() - INTERVAL '7 days', NOW() - INTERVAL '1 day'),
('q2222222-2222-2222-2222-222222222222', 'p2222222-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 50, 'Los Angeles, CA', 'custom', 599.50, 'offered', NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 hours'),
('q3333333-3333-3333-3333-333333333333', 'p4444444-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', '33333333-3333-3333-3333-333333333333', 10, 'Chicago, IL', 'initial', 224.90, 'pending', NOW() - INTERVAL '3 days', NOW() - INTERVAL '12 hours'),
('q4444444-4444-4444-4444-444444444444', 'p7777777-7777-7777-7777-777777777777', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 100, 'Houston, TX', 'custom', 1599.00, 'rejected', NOW() - INTERVAL '2 days', NOW() - INTERVAL '18 hours'),
('q5555555-5555-5555-5555-555555555555', 'pbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '66666666-6666-6666-6666-666666666666', 1, 'Phoenix, AZ', 'initial', 34.99, 'accepted', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 hours');

-- Insert sample quotation comments
INSERT INTO quotation_comments (id, quotation_id, user_id, comment, created_at) VALUES
('qc111111-1111-1111-1111-111111111111', 'q1111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Can you offer a discount for buying 2 units?', NOW() - INTERVAL '6 days'),
('qc222222-2222-2222-2222-222222222222', 'q1111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Yes, I can offer 10% discount for 2 units. Updated price: $179.98', NOW() - INTERVAL '6 days' + INTERVAL '2 hours'),
('qc333333-3333-3333-3333-333333333333', 'q1111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Perfect! I accept this offer.', NOW() - INTERVAL '5 days'),
('qc444444-4444-4444-4444-444444444444', 'q2222222-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', 'Could you include free shipping for this bulk order?', NOW() - INTERVAL '4 days'),
('qc555555-5555-5555-5555-555555555555', 'q2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Free shipping is included for orders over $500. Let me know if you want to proceed.', NOW() - INTERVAL '4 days' + INTERVAL '1 hour');

-- Insert sample orders
INSERT INTO orders (id, quotation_id, product_id, customer_id, seller_id, quantity, total_price, status, created_at, updated_at) VALUES
('o1111111-1111-1111-1111-111111111111', 'q1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 2, 179.98, 'delivered', NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'),
('o2222222-2222-2222-2222-222222222222', 'q5555555-5555-5555-5555-555555555555', 'pbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '66666666-6666-6666-6666-666666666666', 1, 34.99, 'shipped', NOW() - INTERVAL '12 hours', NOW() - INTERVAL '2 hours'),
('o3333333-3333-3333-3333-333333333333', NULL, 'p4444444-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', '33333333-3333-3333-3333-333333333333', 3, 74.97, 'accepted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'),
('o4444444-4444-4444-4444-444444444444', NULL, 'p9999999-9999-9999-9999-999999999999', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '55555555-5555-5555-5555-555555555555', 2, 59.98, 'pending', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '1 hour');

-- Update sequences to avoid conflicts (adjust these values based on your data)
SELECT setval('category_id_seq', 100);

-- Show summary of inserted data
DO $$
BEGIN
    RAISE NOTICE '=== DATA SEEDING COMPLETE ===';
    RAISE NOTICE 'Inserted:';
    RAISE NOTICE '- % categories', (SELECT COUNT(*) FROM category);
    RAISE NOTICE '- % users', (SELECT COUNT(*) FROM users);
    RAISE NOTICE '- % products', (SELECT COUNT(*) FROM products);
    RAISE NOTICE '- % reviews', (SELECT COUNT(*) FROM product_reviews);
    RAISE NOTICE '- % requirements', (SELECT COUNT(*) FROM requirements);
    RAISE NOTICE '- % quotations', (SELECT COUNT(*) FROM quotations);
    RAISE NOTICE '- % quotation comments', (SELECT COUNT(*) FROM quotation_comments);
    RAISE NOTICE '- % orders', (SELECT COUNT(*) FROM orders);
    RAISE NOTICE '================================';
END $$;
