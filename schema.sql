-- Japanese Konbini Inventory Management System Schema
-- Goals:
--   - standard lowercase snake_case names for tables, indexes and constraints
--   - compact numeric types where cardinality is bounded
--   - strict referential integrity (Foreign Keys with RESTRICT on critical history)
--   - UTF8MB4 for Japanese text support (Kanji, Kana), ASCII for system codes
--   - Soft deletes for staff and products to maintain transaction history

SET NAMES utf8mb4;
        
-- -----------------------------------------------------------------------------
-- 1. STAFF ROLES (Role-Based Access Control and permissions)
-- -----------------------------------------------------------------------------
CREATE TABLE `staff_role` (
  `id` tinyint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(64) NOT NULL,
  `power_level` tinyint unsigned NOT NULL DEFAULT 10, 
  -- RBAC LOGIC:
  -- 10 (Clerk): Read products. Transactions: sold, restock, return. No access to Staff/History.
  -- 50 (Manager): Edit all product info. Transactions: ALL (incl. damaged, adjustment). Can view/export History.
  -- 99 (Admin): Full CRUD on Products, Transactions, and Staff. Can manage roles and permissions.
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_staff_role__code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- -----------------------------------------------------------------------------
-- 2. STAFF (Team members, linked to their role)
-- -----------------------------------------------------------------------------
CREATE TABLE `staff` (
  `id` smallint unsigned NOT NULL AUTO_INCREMENT,
  `role_id` tinyint unsigned NOT NULL,
  `employee_code` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `first_name` varchar(64) NOT NULL,
  `last_name` varchar(64) NOT NULL,
  `password_hash` varchar(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1, -- Soft delete: deactivates staff without breaking FKs
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_staff__employee_code` (`employee_code`),
  KEY `idx_staff__role_active` (`role_id`, `is_active`),
  CONSTRAINT `fk_staff__role`
    FOREIGN KEY (`role_id`) REFERENCES `staff_role` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- -----------------------------------------------------------------------------
-- 3. CATEGORY (Product merchandise categories)
-- -----------------------------------------------------------------------------
CREATE TABLE `category` (
  `id` smallint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(128) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_category__code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- -----------------------------------------------------------------------------
-- 4. PRODUCT (Physical product catalog)
-- -----------------------------------------------------------------------------
CREATE TABLE `product` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `jan_code` char(13) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, -- Japanese Article Number (Barcode)
  `category_id` smallint unsigned NOT NULL,
  `name` varchar(200) NOT NULL,
  `price_yen` mediumint unsigned NOT NULL, -- Up to 16M Yen. Compact and exact since Yen has no decimals.
  `stock_quantity` int NOT NULL DEFAULT 0, -- Allows temporary negatives for inventory errors needing fixes
  `description` text DEFAULT NULL,
  `image_url` varchar(1000) CHARACTER SET ascii COLLATE ascii_general_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product__jan_code` (`jan_code`),
  KEY `idx_product__category_id` (`category_id`),
  KEY `idx_product__active_stock` (`is_active`, `stock_quantity`),
  FULLTEXT KEY `ft_product__name_description` (`name`, `description`),
  CONSTRAINT `fk_product__category`
    FOREIGN KEY (`category_id`) REFERENCES `category` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- -----------------------------------------------------------------------------
-- 5. STOCK TRANSACTIONS (Immutable ledger of inventory movements)
-- Note on 'adjustment': Reconciles system data with physical stock (fixes theft, 
-- human errors, found items). Restricted to Manager/Admin power_level.
-- -----------------------------------------------------------------------------
CREATE TABLE `stock_transaction` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` int unsigned NOT NULL,
  `staff_id` smallint unsigned NOT NULL,
  `transaction_type` enum('sold', 'restock', 'damaged', 'adjustment', 'return') CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `quantity` mediumint unsigned NOT NULL, -- Absolute quantity moved
  `transaction_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stock_transaction__product_date` (`product_id`, `transaction_date`),
  KEY `idx_stock_transaction__staff_date` (`staff_id`, `transaction_date`),
  KEY `idx_stock_transaction__type_date` (`transaction_type`, `transaction_date`),
  CONSTRAINT `chk_stock_transaction__quantity` 
    CHECK (`quantity` > 0 OR `transaction_type` = 'adjustment'), -- Movements need at least 1 item; adjustment can reconcile to 0
  CONSTRAINT `fk_stock_transaction__product`
    FOREIGN KEY (`product_id`) REFERENCES `product` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE, -- Prevents deleting a product with transaction history
  CONSTRAINT `fk_stock_transaction__staff`
    FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE  -- Prevents deleting a staff member with transaction history
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;