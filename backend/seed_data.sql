-- Konbini Inventory — Teacher dataset seed
-- Run order: after 01-schema.sql (Docker entrypoint-initdb.d/02-seed.sql)
-- Staff passwords: staff12345 (bcrypt $2b$12$...)
-- Admin password set via INITIAL_ADMIN_PASSWORD env var (handled by Python seeder on first boot)

SET NAMES utf8mb4;

-- -------------------------------------------------------------------------
-- 1. ROLES (idempotent — Python seeder also seeds these, so use INSERT IGNORE)
-- -------------------------------------------------------------------------
INSERT IGNORE INTO `staff_role` (`code`, `name`, `power_level`) VALUES
  ('clerk',   'Clerk',   10),
  ('manager', 'Manager', 50),
  ('admin',   'Admin',   99);

-- -------------------------------------------------------------------------
-- 2. CATEGORIES (9 categories matching the CSV product data)
-- -------------------------------------------------------------------------
INSERT IGNORE INTO `category` (`code`, `name`) VALUES
  ('rice_balls',      'Rice Balls'),
  ('steamed_buns',    'Steamed Buns'),
  ('fried_foods',     'Fried Foods'),
  ('instant_noodles', 'Instant Noodles'),
  ('beverages',       'Beverages'),
  ('snacks_sweets',   'Snacks & Sweets'),
  ('pastries_bread',  'Pastries & Bread'),
  ('sandwiches',      'Sandwiches'),
  ('desserts',        'Desserts');

-- -------------------------------------------------------------------------
-- 3. STAFF (10 named members from CSV — admin seeded separately by Python)
-- password_hash = bcrypt('staff12345')
-- -------------------------------------------------------------------------
INSERT IGNORE INTO `staff` (`role_id`, `employee_code`, `first_name`, `last_name`, `password_hash`, `is_active`, `created_at`, `updated_at`) VALUES
  ((SELECT id FROM staff_role WHERE code = 'manager'), 'KT001', 'Kenji',  'Tanaka',    '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'YM001', 'Yuki',   'Mori',      '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'HT001', 'Hina',   'Takahashi', '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'SI001', 'Sota',   'Ito',        '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'AT001', 'Akari',  'Takahashi', '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'HW001', 'Haruto', 'Watanabe',  '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'RK001', 'Ryota',  'Kato',      '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'MS001', 'Mio',    'Shimizu',   '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'KY001', 'Kaito',  'Yamada',    '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ((SELECT id FROM staff_role WHERE code = 'clerk'),   'YK001', 'Yuma',   'Kimura',    '$2b$12$WAsKXHzeRZKQXA4trX041uPEqRjLBFbtPzMTOkacqh5tYXx1SpApq', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00');

-- -------------------------------------------------------------------------
-- 4. PRODUCTS (32 products from CSV, subquery for category_id)
-- JAN codes: 4901777000001–4901777000032
-- -------------------------------------------------------------------------
INSERT IGNORE INTO `product` (`jan_code`, `category_id`, `name`, `price_yen`, `stock_quantity`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
  ('4901777000001', (SELECT id FROM category WHERE code = 'rice_balls'),      'Onigiri Tuna Mayo',              168, 142, 'Classic tuna and mayonnaise rice ball wrapped in crispy nori. FamilyMart''s best-selling onigiri, freshly made daily.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000002', (SELECT id FROM category WHERE code = 'rice_balls'),      'Onigiri Salmon',                 168,  98, 'Tender grilled salmon flakes in a lightly seasoned rice ball. A timeless favorite loved by customers of all ages.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000003', (SELECT id FROM category WHERE code = 'rice_balls'),      'Onigiri Umeboshi',               158, 211, 'Traditional salted plum rice ball with a refreshing tangy center. A healthy and classic Japanese convenience store staple.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000004', (SELECT id FROM category WHERE code = 'rice_balls'),      'Onigiri Mentaiko',               178,  76, 'Spicy cod roe stuffed inside perfectly seasoned rice. A bold and savory flavor that keeps customers coming back.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000005', (SELECT id FROM category WHERE code = 'rice_balls'),      'Onigiri Teriyaki Chicken',       178, 133, 'Juicy teriyaki chicken pieces wrapped in a fluffy rice ball. Sweet, savory, and satisfying in every bite.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000006', (SELECT id FROM category WHERE code = 'steamed_buns'),    'FamilyMart Steamed Bun Pork',    130, 187, 'Pillowy soft steamed bun filled with savory seasoned pork. A FamilyMart icon available at the hot food counter all day.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000007', (SELECT id FROM category WHERE code = 'steamed_buns'),    'FamilyMart Steamed Bun Custard', 130, 204, 'Fluffy steamed bun filled with rich, creamy custard cream. The perfect sweet treat warm from the counter.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000008', (SELECT id FROM category WHERE code = 'steamed_buns'),    'FamilyMart Steamed Bun Pizza',   140,  95, 'Soft steamed bun stuffed with tomato sauce, cheese, and pepperoni. A fun and filling snack loved by kids and adults.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000009', (SELECT id FROM category WHERE code = 'fried_foods'),     'Famichiki Original',             230, 318, 'FamilyMart''s legendary fried chicken — crispy, juicy, and perfectly seasoned. Japan''s most iconic convenience store hot food item.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000010', (SELECT id FROM category WHERE code = 'fried_foods'),     'Famichiki Spicy',                230, 274, 'The fiery version of FamilyMart''s legendary Famichiki with a bold spicy kick. A must-try for heat lovers.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000011', (SELECT id FROM category WHERE code = 'fried_foods'),     'Karaage Chicken 3pc',            220, 156, 'Three pieces of golden deep-fried Japanese karaage chicken, seasoned with soy sauce and ginger. Crispy outside, tender inside.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000012', (SELECT id FROM category WHERE code = 'fried_foods'),     'Famichiki Cheese',               250,  89, 'Juicy fried chicken filled with melted cheese inside. Indulgent, gooey, and impossible to eat just one.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000013', (SELECT id FROM category WHERE code = 'instant_noodles'), 'Nissin Cup Noodle Seafood',      238, 421, 'Nissin''s iconic seafood cup noodle with springy noodles in a savory seafood broth. Ready in 3 minutes — a true convenience store essential.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000014', (SELECT id FROM category WHERE code = 'instant_noodles'), 'Sapporo Ichiban Miso Ramen',     278, 367, 'Rich miso-flavored instant ramen with firm noodles and a deeply satisfying broth. Japan''s top-selling bagged ramen brand.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000015', (SELECT id FROM category WHERE code = 'instant_noodles'), 'Maruchan Seimen Soy Sauce',      268, 298, 'Premium-style instant ramen with a refined soy sauce broth and wavy noodles that mimic freshly made ramen.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000016', (SELECT id FROM category WHERE code = 'beverages'),       'Itoen Oi Ocha Green Tea 500ml',  158, 512, 'Japan''s leading bottled green tea — clean, refreshing, and naturally unsweetened. Brewed from carefully selected Japanese tea leaves.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000017', (SELECT id FROM category WHERE code = 'beverages'),       'Suntory Boss Coffee Can',        168, 488, 'Smooth and balanced canned coffee with a perfect blend of rich coffee and fresh milk. Japan''s most trusted canned coffee brand.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000018', (SELECT id FROM category WHERE code = 'beverages'),       'Coca-Cola 500ml',                158, 634, 'The world''s favorite sparkling cola in a convenient 500ml bottle. Ice cold and refreshing — a timeless classic.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000019', (SELECT id FROM category WHERE code = 'beverages'),       'Pocari Sweat 500ml',             168, 401, 'Japan''s iconic ion supply drink that replenishes electrolytes and hydration. Light, refreshing, and perfect after exercise.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000020', (SELECT id FROM category WHERE code = 'beverages'),       'FamilyMart Cafe Latte',          220, 176, 'Freshly brewed FamilyMart cafe latte made with 100% Arabica beans and steamed milk. Barista quality at convenience store speed.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000021', (SELECT id FROM category WHERE code = 'snacks_sweets'),   'Pocky Chocolate',                198, 344, 'Japan''s most iconic biscuit stick snack — thin crispy sticks coated in smooth milk chocolate. Loved by all ages worldwide.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000022', (SELECT id FROM category WHERE code = 'snacks_sweets'),   'Pringles Original',              298, 223, 'The world-famous stacked potato crisp in the iconic resealable can. Perfectly seasoned and satisfyingly crunchy.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000023', (SELECT id FROM category WHERE code = 'snacks_sweets'),   'KitKat Matcha',                  398, 167, 'Premium Japanese matcha KitKat with crispy wafer layers coated in smooth green tea chocolate. A beloved Japan-exclusive flavor.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000024', (SELECT id FROM category WHERE code = 'snacks_sweets'),   'Meiji Milk Chocolate',           198, 289, 'Velvety smooth Meiji milk chocolate made with premium cacao. Simple, satisfying, and one of Japan''s all-time best-selling chocolate bars.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000025', (SELECT id FROM category WHERE code = 'snacks_sweets'),   'Calbee Jagariko Salad',          168, 312, 'Crunchy potato stick snacks in a convenient resealable cup. The salad flavor is a Japanese convenience store legend.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000026', (SELECT id FROM category WHERE code = 'pastries_bread'),  'FamilyMart Cream Puff',          168,  94, 'Light choux pastry filled with a generous cloud of fresh whipped cream. FamilyMart''s signature dessert, fresh daily.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000027', (SELECT id FROM category WHERE code = 'pastries_bread'),  'Melon Pan',                      148, 138, 'Japan''s beloved sweet bread with a crispy cookie crust and soft fluffy interior. A classic bakery item reimagined for the convenience store.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000028', (SELECT id FROM category WHERE code = 'pastries_bread'),  'Yakisoba Pan',                   198, 117, 'A Japanese convenience store icon — soft hot dog bun stuffed with savory stir-fried yakisoba noodles. Carbs on carbs, gloriously.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000029', (SELECT id FROM category WHERE code = 'sandwiches'),      'Egg Salad Sandwich',             298, 203, 'Thick, creamy egg salad generously layered between soft crustless Japanese milk bread. The undisputed king of Japanese convenience store sandwiches.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000030', (SELECT id FROM category WHERE code = 'sandwiches'),      'Tuna & Corn Sandwich',           298, 178, 'Flaky tuna mixed with sweet corn and creamy mayo, packed into fluffy white sandwich bread. A satisfying classic that never gets old.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000031', (SELECT id FROM category WHERE code = 'desserts'),        'FamilyMart Pudding',             198, 145, 'Silky smooth caramel pudding with a deep amber caramel sauce. Made fresh daily — FamilyMart''s most beloved dessert cup.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00'),
  ('4901777000032', (SELECT id FROM category WHERE code = 'desserts'),        'FamilyMart Strawberry Parfait',  398,  62, 'Layers of fresh strawberry, whipped cream, cornflakes, and strawberry jelly in a tall parfait cup. A seasonal showstopper.', 1, '2025-06-01 09:00:00', '2025-06-01 09:00:00');

-- -------------------------------------------------------------------------
-- 5. STOCK TRANSACTIONS (105 rows from CSV)
-- product_id resolved via JAN code (P001 → JAN ...0001, etc.)
-- staff_id resolved via employee_code
-- -------------------------------------------------------------------------
INSERT INTO `stock_transaction` (`product_id`, `staff_id`, `transaction_type`, `quantity`, `transaction_date`, `notes`) VALUES
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',    100, '2025-07-01 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-01 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='YM001'), 'restock',    120, '2025-07-01 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='YM001'), 'restock',    150, '2025-07-01 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='YM001'), 'restock',    160, '2025-07-01 14:10:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='HT001'), 'sold',        12, '2025-07-01 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='HT001'), 'sold',        35, '2025-07-01 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='HT001'), 'sold',        28, '2025-07-01 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000026'), (SELECT id FROM staff WHERE employee_code='HT001'), 'sold',        18, '2025-07-01 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000032'), (SELECT id FROM staff WHERE employee_code='HT001'), 'sold',         9, '2025-07-01 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000002'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-02 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000006'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     90, '2025-07-02 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000021'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',     75, '2025-07-02 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000017'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',    140, '2025-07-02 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        41, '2025-07-02 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        33, '2025-07-02 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        52, '2025-07-02 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        15, '2025-07-02 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        48, '2025-07-02 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000007'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        22, '2025-07-02 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000003'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-03 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',    100, '2025-07-03 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='YM001'), 'restock',    120, '2025-07-03 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000023'), (SELECT id FROM staff WHERE employee_code='YM001'), 'restock',     40, '2025-07-03 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        38, '2025-07-03 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        31, '2025-07-03 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        44, '2025-07-03 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000006'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        26, '2025-07-03 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000031'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        17, '2025-07-03 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000032'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        11, '2025-07-03 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000004'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     60, '2025-07-04 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000010'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-04 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000019'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',    100, '2025-07-04 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000025'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',     70, '2025-07-04 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        44, '2025-07-04 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        36, '2025-07-04 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        58, '2025-07-04 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        19, '2025-07-04 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000022'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        14, '2025-07-04 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000026'), (SELECT id FROM staff WHERE employee_code='MS001'), 'sold',        21, '2025-07-04 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000005'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     60, '2025-07-05 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000011'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     70, '2025-07-05 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='KY001'), 'restock',    150, '2025-07-05 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000030'), (SELECT id FROM staff WHERE employee_code='KY001'), 'restock',     55, '2025-07-05 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        39, '2025-07-05 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        42, '2025-07-05 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        50, '2025-07-05 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        55, '2025-07-05 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000006'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        30, '2025-07-05 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000021'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        25, '2025-07-05 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000012'), (SELECT id FROM staff WHERE employee_code='KT001'), 'damaged',      3, '2025-07-05 17:00:00', 'Damaged during delivery — disposed'),
  ((SELECT id FROM product WHERE jan_code='4901777000032'), (SELECT id FROM staff WHERE employee_code='KT001'), 'damaged',      2, '2025-07-05 17:05:00', 'Expired before sell-by date — disposed'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='HT001'), 'restock',     80, '2025-07-06 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='HT001'), 'restock',    100, '2025-07-06 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000017'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',    130, '2025-07-06 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000024'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',     65, '2025-07-06 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        47, '2025-07-06 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        38, '2025-07-06 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        61, '2025-07-06 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        53, '2025-07-06 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        22, '2025-07-06 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000031'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        19, '2025-07-06 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000002'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-07 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000008'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     50, '2025-07-07 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000020'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',     45, '2025-07-07 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000028'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',     55, '2025-07-07 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        43, '2025-07-07 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        40, '2025-07-07 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        59, '2025-07-07 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        64, '2025-07-07 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000006'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        28, '2025-07-07 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000023'), (SELECT id FROM staff WHERE employee_code='HW001'), 'sold',        12, '2025-07-07 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000026'), (SELECT id FROM staff WHERE employee_code='YM001'), 'damaged',      1, '2025-07-07 17:00:00', 'Dropped and damaged on shelf'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-08 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',    100, '2025-07-08 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='MS001'), 'restock',    120, '2025-07-08 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='MS001'), 'restock',    150, '2025-07-08 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        50, '2025-07-08 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        45, '2025-07-08 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        70, '2025-07-08 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        55, '2025-07-08 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        24, '2025-07-08 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000032'), (SELECT id FROM staff WHERE employee_code='KY001'), 'sold',        14, '2025-07-08 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000015'), (SELECT id FROM staff WHERE employee_code='KT001'), 'damaged',      4, '2025-07-08 17:00:00', 'Packaging torn — removed from shelf'),
  ((SELECT id FROM product WHERE jan_code='4901777000005'), (SELECT id FROM staff WHERE employee_code='HT001'), 'restock',     60, '2025-07-09 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000011'), (SELECT id FROM staff WHERE employee_code='HT001'), 'restock',     70, '2025-07-09 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000019'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',    100, '2025-07-09 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000027'), (SELECT id FROM staff WHERE employee_code='SI001'), 'restock',     50, '2025-07-09 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        46, '2025-07-09 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        41, '2025-07-09 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        62, '2025-07-09 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        68, '2025-07-09 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000006'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        32, '2025-07-09 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000021'), (SELECT id FROM staff WHERE employee_code='YK001'), 'sold',        28, '2025-07-09 21:25:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',     80, '2025-07-10 08:00:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='KT001'), 'restock',    100, '2025-07-10 08:05:00', 'Morning restock from distribution center'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',    120, '2025-07-10 14:00:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',    150, '2025-07-10 14:05:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='RK001'), 'restock',    160, '2025-07-10 14:10:00', 'Afternoon restock'),
  ((SELECT id FROM product WHERE jan_code='4901777000001'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        52, '2025-07-10 21:00:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000009'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        48, '2025-07-10 21:05:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000018'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        72, '2025-07-10 21:10:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000013'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        58, '2025-07-10 21:15:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000016'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        66, '2025-07-10 21:20:00', 'End of day sales count'),
  ((SELECT id FROM product WHERE jan_code='4901777000029'), (SELECT id FROM staff WHERE employee_code='AT001'), 'sold',        26, '2025-07-10 21:25:00', 'End of day sales count');
