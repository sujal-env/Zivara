-- Sample seed data for development
INSERT INTO categories (id, name, slug, position, is_active) VALUES
  (uuid_generate_v4(), 'Necklaces', 'necklaces', 1, true),
  (uuid_generate_v4(), 'Rings', 'rings', 2, true),
  (uuid_generate_v4(), 'Earrings', 'earrings', 3, true),
  (uuid_generate_v4(), 'Bracelets', 'bracelets', 4, true),
  (uuid_generate_v4(), 'Bangles', 'bangles', 5, true),
  (uuid_generate_v4(), 'Anklets', 'anklets', 6, true),
  (uuid_generate_v4(), 'Pendants', 'pendants', 7, true),
  (uuid_generate_v4(), 'Mangalsutra', 'mangalsutra', 8, true)
ON CONFLICT (slug) DO NOTHING;

-- Admin user (password: Sujal@2257)
INSERT INTO users (email, password_hash, name, role, is_verified) VALUES
  ('jewelsbyzivara@gmail.com', '$2a$10$0uIWaNpkuW.3ouGWj6mCQenaT6NXSIwOQrZqUwyGK6b3mrJhd7E4S', 'Zivara Admin', 'admin', true)
ON CONFLICT (email) DO NOTHING;

-- Welcome coupon for new users
INSERT INTO coupons (code, description, type, value, min_order_amount, usage_limit, user_limit, valid_from, valid_until, is_active)
VALUES ('WELCOME10', 'Welcome gift — 10% off your first order', 'percent', 10, 0, NULL, 1, NOW(), NOW() + INTERVAL '10 years', true)
ON CONFLICT (code) DO NOTHING;

-- Sample banners
INSERT INTO banners (title, subtitle, image_url, cta_text, cta_link, position, is_active) VALUES
  ('Bridal Collection 2025', 'Timeless elegance for your special day', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920', 'Shop Now', '/collections/bridal', 1, true),
  ('New Gold Arrivals', 'Pure 22K gold jewellery crafted with love', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1920', 'Explore', '/collections/rings', 2, true)
ON CONFLICT DO NOTHING;
