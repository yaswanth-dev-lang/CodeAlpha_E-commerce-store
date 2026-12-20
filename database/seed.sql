-- ============================================================================
-- NovaMart E-Commerce Seed Data
-- Demo Customer: alex@novamart.com / Demo1234!
-- Demo Admin:    admin@novamart.com / Admin1234!
-- ============================================================================

USE ecommerce_db;

-- Seed Users
INSERT INTO users (id, full_name, email, password_hash, phone, is_active) VALUES
(1, 'Alex Rivera', 'alex@novamart.com', '$2a$10$PHMnJQcQZD4KVEPqq/8eeONV9BGlivfX2m4HcDOshGfHi7uy0vGka', '+1 (555) 234-5678', 1),
(2, 'Maya Chen', 'maya@novamart.com', '$2a$10$PHMnJQcQZD4KVEPqq/8eeONV9BGlivfX2m4HcDOshGfHi7uy0vGka', '+1 (555) 876-5432', 1);

-- Seed Admins
INSERT INTO admins (id, full_name, email, password_hash, role, is_active) VALUES
(1, 'NovaMart Administrator', 'admin@novamart.com', '$2a$10$YbG.lZl6GnoGrrJAMCDp3uv7wuNlgt0jdasYJtEY8SDdO9pQWA8xa', 'super_admin', 1);

-- Seed Categories
INSERT INTO categories (id, name, slug, description, image_url, is_active) VALUES
(1, 'Electronics', 'electronics', 'Audio, wearables, laptops, and smart essentials engineered for everyday performance.', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80', 1),
(2, 'Fashion', 'fashion', 'Minimalist apparel, outerwear, and everyday wardrobe staples with tailored fits.', 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80', 1),
(3, 'Home & Living', 'home-living', 'Modern lighting, ceramics, and workspace essentials to elevate every room.', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', 1),
(4, 'Footwear', 'footwear', 'Comfort-first sneakers, boots, and minimalist silhouettes built to go the distance.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 1),
(5, 'Accessories', 'accessories', 'Leather goods, watches, eyewear, and carry essentials crafted to last.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 1),
(6, 'Sports & Fitness', 'sports-fitness', 'Performance gear, hydration, and training essentials for active lifestyles.', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80', 1);

-- Seed Products (18 rich commercial products)
INSERT INTO products (id, category_id, name, slug, sku, short_description, description, price, discount_price, stock_quantity, brand, is_featured, is_trending, is_new_arrival, is_active, rating_avg, rating_count, sold_count) VALUES
(1, 1, 'Aura Pro Wireless ANC Headphones', 'aura-pro-wireless-anc-headphones', 'EL-AURA-001',
 'Adaptive noise cancelling headphones with 42-hour battery and studio-grade drivers.',
 'Experience pure, uninterrupted sound with the Aura Pro Wireless ANC Headphones. Engineered with custom 40mm titanium-coated drivers, dual-mode hybrid active noise cancellation, and plush memory foam earcups wrapped in breathable vegan leather. Seamlessly switch between two Bluetooth 5.3 devices and enjoy up to 42 hours of playback on a single charge.',
 299.99, 229.99, 34, 'AuraSound', 1, 1, 0, 1, 4.80, 3, 214),

(2, 1, 'Pulse X Smart Watch Series 5', 'pulse-x-smart-watch-series-5', 'EL-PULS-002',
 'AMOLED titanium smartwatch with ECG, GPS tracking, and 7-day battery life.',
 'Stay connected and track every metric with precision. The Pulse X Series 5 features an edge-to-edge 1.9-inch sapphire AMOLED display, dual-band GPS, continuous heart-rate and SpO2 monitoring, sleep insights, and 5ATM water resistance. Built inside an ultra-light aerospace titanium bezel.',
 349.00, 279.00, 22, 'ChronoTech', 1, 1, 1, 1, 4.70, 2, 168),

(3, 1, 'Lumen 4K Mechanical Desk Lamp Bar', 'lumen-4k-mechanical-desk-lamp-bar', 'EL-LUMN-003',
 'Eye-care monitor light bar with wireless rotary dimmer and auto-dimming sensor.',
 'Eliminate screen glare and transform your workspace lighting. The Lumen Monitor Light Bar clips effortlessly onto any flat or curved display, delivering asymmetric CRI 97+ illumination across your desk with zero screen reflection. Adjust color temperature from warm 2700K to crisp 6500K via the weighted aluminum wireless puck.',
 89.99, 69.99, 48, 'LumenStudio', 0, 1, 1, 1, 4.90, 2, 310),

(4, 1, 'SonicMini Portable Bluetooth Speaker', 'sonicmini-portable-bluetooth-speaker', 'EL-SONI-004',
 'IP67 waterproof compact speaker with 360-degree stereo sound and 16h playtime.',
 'Big sound in a palm-sized anodized aluminum shell. SonicMini delivers rich bass, crystal-clear vocals, and true 360-degree spatial audio. Rated IP67 dust and waterproof for beach days, hikes, or poolside listening.',
 119.00, 89.00, 40, 'AuraSound', 1, 0, 1, 1, 4.60, 1, 145),

(5, 2, 'Nordic Merino Crewneck Sweater', 'nordic-merino-crewneck-sweater', 'FA-NORD-005',
 'Ultra-soft 100% extra-fine merino wool knit with a refined tailored silhouette.',
 'Knitted from ethically sourced 19.5-micron extra-fine merino wool, this breathable crewneck transitions effortlessly from office layering to weekend wear. Naturally temperature-regulating, odor-resistant, and finished with ribbed cuffs that hold their shape wash after wash.',
 125.00, 94.99, 28, 'Atelier North', 1, 0, 0, 1, 4.50, 1, 96),

(6, 2, 'Metro All-Weather Trench Jacket', 'metro-all-weather-trench-jacket', 'FA-METR-006',
 'Water-repellent structured trench coat with breathable matte cotton-nylon shell.',
 'Designed for unpredictable city commutes. The Metro Trench pairs a classic tailored collar with modern technical protection — fully seam-sealed water repellency, hidden magnetic placket, interior zip pockets, and a lightweight breathable lining.',
 210.00, 165.00, 15, 'Atelier North', 0, 1, 1, 1, 4.80, 1, 74),

(7, 2, 'Everyday Heavyweight Cotton Hoodie', 'everyday-heavyweight-cotton-hoodie', 'FA-HOOD-007',
 '420 GSM organic combed cotton fleece with relaxed drop-shoulder fit.',
 'Built to become your go-to layer. Cut from dense 420 GSM organic cotton loopback fleece with double-lined hood, tonal flatlock stitching, and zero shrinkage pre-wash treatment.',
 78.00, NULL, 60, 'Kanso Wear', 0, 1, 0, 1, 4.40, 1, 203),

(8, 3, 'Solstice Minimalist Ceramic Table Lamp', 'solstice-minimalist-ceramic-table-lamp', 'HL-SOLS-008',
 'Hand-glazed matte ceramic base with warm linen drum shade and braided cord.',
 'Add calm sculptural warmth to your bedside or living room. Each Solstice lamp features a wheel-thrown ceramic base paired with a natural Belgian linen diffuser and a dimmable warm-white LED bulb included.',
 139.00, 109.00, 18, 'TerraHome', 1, 0, 1, 1, 4.90, 1, 88),

(9, 3, 'BrewCraft Pour-Over Coffee Carafe Set', 'brewcraft-pour-over-coffee-carafe-set', 'HL-BREW-009',
 'Borosilicate glass gooseneck carafe with reusable stainless steel micro-filter.',
 'Elevate your morning ritual. BrewCraft combines heat-resistant borosilicate glass, a walnut insulated collar, and a precision laser-etched steel dripper for clean, aromatic pour-over coffee without paper waste.',
 64.00, 49.99, 52, 'BrewCraft', 0, 1, 0, 1, 4.70, 1, 190),

(10, 3, 'ErgoStand Solid Walnut Monitor Riser', 'ergostand-solid-walnut-monitor-riser', 'HL-ERGO-010',
 'American black walnut desk shelf with concealed storage and matte steel legs.',
 'Lift your display to eye level and reclaim valuable desk space. Crafted from sustainably harvested solid walnut finished in natural matte oil, strong enough to hold ultrawide monitors or dual studio speakers.',
 169.00, 139.00, 9, 'Forma Desk', 1, 0, 0, 1, 4.80, 1, 112),

(11, 4, 'Velocity Knit Running Sneakers', 'velocity-knit-running-sneakers', 'FW-VELO-011',
 'Featherweight engineered mesh runner with dual-density responsive foam midsole.',
 'Engineered for effortless daily miles. Velocity Knit combines an adaptive breathable upper, energy-returning nitrogen-infused foam cushioning, and a high-grip carbon-rubber outsole built for road and track.',
 149.00, 119.00, 31, 'StrideLab', 1, 1, 1, 1, 4.90, 2, 276),

(12, 4, 'Court Classic Full-Grain Leather Sneakers', 'court-classic-full-grain-leather-sneakers', 'FW-CRTC-012',
 'Minimalist low-top silhouette handcrafted from Italian full-grain calfskin.',
 'Timeless versatility meets modern comfort. Featuring a stitched Margom cupsole, vegetable-tanned leather lining, and cushioned cork footbed that molds to your foot over time.',
 185.00, 149.00, 19, 'StrideLab', 0, 1, 0, 1, 4.60, 1, 134),

(13, 4, 'Alpine Suede Chelsea Boots', 'alpine-suede-chelsea-boots', 'FW-ALPI-013',
 'Weather-treated water-resistant suede boots with Goodyear-welted sole.',
 'Smart enough for dinners, rugged enough for rain. Hand-finished suede upper with elastic side gussets, heel pull tab, and slip-resistant commando rubber tread.',
 229.00, NULL, 7, 'Atelier North', 0, 0, 1, 1, 4.70, 0, 58),

(14, 5, 'Monarch Minimalist Chronograph Watch', 'monarch-minimalist-chronograph-watch', 'AC-MONA-014',
 'Japanese quartz chronograph with sapphire crystal and interchangeable leather strap.',
 'Precision horology stripped back to its purest form. A brushed 40mm 316L stainless steel case houses a sunburst dial, scratch-proof sapphire glass, and quick-release Italian leather strap.',
 199.00, 159.00, 26, 'ChronoTech', 1, 1, 0, 1, 4.80, 1, 187),

(15, 5, 'Nomad 24L Weatherproof Commuter Backpack', 'nomad-24l-weatherproof-commuter-backpack', 'AC-NOMA-015',
 'Recycled ballistic nylon pack with padded 16-inch laptop vault and luggage pass-through.',
 'Built for daily work and weekend carry-ons alike. Nomad features YKK AquaGuard zippers, dedicated tech organization, quick-access passport pocket, and contoured breathable back paneling.',
 139.00, 114.99, 36, 'NomadCarry', 0, 1, 1, 1, 4.90, 1, 221),

(16, 5, 'Solis Polarized Acetate Sunglasses', 'solis-polarized-acetate-sunglasses', 'AC-SOLI-016',
 'Hand-polished Mazzucchelli acetate frames with UV400 polarized lenses.',
 'Crystal-clear vision with timeless architectural lines. Lightweight cellulose acetate frames paired with anti-reflective polarized lenses and reinforced five-barrel stainless hinges.',
 95.00, 72.00, 44, 'Kanso Wear', 0, 0, 1, 1, 4.50, 0, 89),

(17, 6, 'HydraCore Insulated Titanium Flask 32oz', 'hydracore-insulated-titanium-flask-32oz', 'SP-HYDR-017',
 'Triple-wall vacuum bottle keeping drinks ice cold for 36 hours or hot for 18.',
 'Featherlight strength meets all-day temperature retention. Leak-proof chug cap, powder-coated non-slip grip, and wide-mouth opening fit for ice cubes and easy cleaning.',
 49.00, 39.00, 75, 'PeakForm', 0, 1, 1, 1, 4.80, 1, 340),

(18, 6, 'FlexPro Alignment Yoga & Training Mat', 'flexpro-alignment-yoga-training-mat', 'SP-FLEX-018',
 '6mm eco-friendly natural rubber mat with laser-etched posture guides.',
 'Zero-slip stability even during the toughest sweat sessions. Sustainably harvested natural rubber base cushions joints while the polyurethane top layer grips better with moisture.',
 84.00, 64.99, 4, 'PeakForm', 0, 0, 0, 1, 4.70, 0, 129);

-- Seed Product Images (multiple gallery images for featured products)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES
(1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', 'Aura Pro Wireless ANC Headphones', 1, 0),
(1, 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80', 'Aura Pro Headphones side angle', 0, 1),
(1, 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80', 'Aura Pro Headphones lifestyle', 0, 2),
(2, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', 'Pulse X Smart Watch Series 5', 1, 0),
(2, 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80', 'Pulse X Smart Watch dial close-up', 0, 1),
(3, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80', 'Lumen 4K Mechanical Desk Lamp Bar', 1, 0),
(4, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80', 'SonicMini Portable Bluetooth Speaker', 1, 0),
(5, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80', 'Nordic Merino Crewneck Sweater', 1, 0),
(6, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', 'Metro All-Weather Trench Jacket', 1, 0),
(7, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80', 'Everyday Heavyweight Cotton Hoodie', 1, 0),
(8, 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80', 'Solstice Minimalist Ceramic Table Lamp', 1, 0),
(9, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80', 'BrewCraft Pour-Over Coffee Carafe Set', 1, 0),
(10, 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80', 'ErgoStand Solid Walnut Monitor Riser', 1, 0),
(11, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 'Velocity Knit Running Sneakers', 1, 0),
(11, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80', 'Velocity Knit Sneakers detail', 0, 1),
(12, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80', 'Court Classic Full-Grain Leather Sneakers', 1, 0),
(13, 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80', 'Alpine Suede Chelsea Boots', 1, 0),
(14, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80', 'Monarch Minimalist Chronograph Watch', 1, 0),
(15, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', 'Nomad 24L Weatherproof Commuter Backpack', 1, 0),
(16, 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80', 'Solis Polarized Acetate Sunglasses', 1, 0),
(17, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80', 'HydraCore Insulated Titanium Flask 32oz', 1, 0),
(18, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80', 'FlexPro Alignment Yoga & Training Mat', 1, 0);

-- Seed Coupons
INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active) VALUES
('WELCOME15', '15% off your first order over $50', 'percentage', 15.00, 50.00, 60.00, 500, '2028-12-31 23:59:59', 1),
('SAVE20', '$20 off orders of $120 or more', 'fixed', 20.00, 120.00, NULL, 300, '2028-12-31 23:59:59', 1),
('NOVA10', '10% off storewide', 'percentage', 10.00, 0.00, 40.00, 1000, '2028-12-31 23:59:59', 1);

-- Seed Addresses
INSERT INTO addresses (user_id, label, full_name, phone, street_address, city, state, postal_code, country, is_default) VALUES
(1, 'Home', 'Alex Rivera', '+1 (555) 234-5678', '742 Evergreen Terrace, Apt 4B', 'San Francisco', 'CA', '94107', 'United States', 1),
(1, 'Office', 'Alex Rivera', '+1 (555) 234-5678', '500 Howard Street, Floor 8', 'San Francisco', 'CA', '94105', 'United States', 0);

-- Seed Sample Orders
INSERT INTO orders (id, order_number, user_id, shipping_full_name, shipping_phone, shipping_email, shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country, payment_method, payment_status, order_status, subtotal, discount_amount, delivery_charge, total_amount, coupon_code, notes) VALUES
(1, 'NM-20261215-DEMO1', 1, 'Alex Rivera', '+1 (555) 234-5678', 'alex@novamart.com', '742 Evergreen Terrace, Apt 4B', 'San Francisco', 'CA', '94107', 'United States', 'simulated_card', 'paid', 'delivered', 348.99, 34.90, 0.00, 314.09, 'NOVA10', 'Leave at front concierge'),
(2, 'NM-20261218-DEMO2', 2, 'Maya Chen', '+1 (555) 876-5432', 'maya@novamart.com', '210 Pine Street, Suite 12', 'Seattle', 'WA', '98101', 'United States', 'cod', 'pending', 'shipped', 119.00, 0.00, 0.00, 119.00, NULL, NULL);

INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, quantity, line_total) VALUES
(1, 1, 'Aura Pro Wireless ANC Headphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', 229.99, 1, 229.99),
(1, 11, 'Velocity Knit Running Sneakers', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 119.00, 1, 119.00),
(2, 11, 'Velocity Knit Running Sneakers', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 119.00, 1, 119.00);

-- Seed Reviews
INSERT INTO reviews (product_id, user_id, rating, title, comment) VALUES
(1, 1, 5, 'Unbelievable sound clarity', 'The noise cancellation completely blocks out my commute and the earcups stay comfortable for 8-hour workdays.'),
(1, 2, 5, 'Worth every penny', 'Battery genuinely lasts all week. Switching seamlessly between my laptop and phone is a huge plus.'),
(2, 1, 5, 'Crisp AMOLED display', 'Super lightweight titanium build and the battery easily runs for 6 full days with workouts tracked.'),
(11, 2, 5, 'Cloud-like cushioning', 'Ran my first half-marathon in these right out of the box with zero blisters. Amazing energy return.'),
(3, 1, 5, 'Zero desk glare', 'Best upgrade I made to my home office setup. The wireless dimmer puck feels solid and premium.'),
(15, 2, 5, 'Thoughtful organization', 'Fits my 16-inch laptop, charger, headphones, and gym clothes without looking bulky.');

-- Recalculate accurate rating averages from seeded reviews
UPDATE products p
SET rating_avg = COALESCE((SELECT ROUND(AVG(r.rating), 2) FROM reviews r WHERE r.product_id = p.id), p.rating_avg),
    rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id)
WHERE p.id IN (1, 2, 3, 11, 15);
