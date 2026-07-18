-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 18, 2026
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `merchandising_db`
--
CREATE DATABASE IF NOT EXISTS `merchandising_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `merchandising_db`;

-- --------------------------------------------------------
--
-- Drop existing tables in correct order (respect FK constraints)
--

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `reservation_items`;
DROP TABLE IF EXISTS `reservations`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `sales_items`;
DROP TABLE IF EXISTS `sales`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `customers`;
DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `bi_insights`;
DROP TABLE IF EXISTS `category_breakdown`;
DROP TABLE IF EXISTS `cloud_backups`;
DROP TABLE IF EXISTS `cloud_stats`;
DROP TABLE IF EXISTS `inventory_items`;
DROP TABLE IF EXISTS `kpis`;
DROP TABLE IF EXISTS `merchandise`;
DROP TABLE IF EXISTS `purchase_orders`;
DROP TABLE IF EXISTS `report_types`;
DROP TABLE IF EXISTS `revenue_forecast`;
DROP TABLE IF EXISTS `sales_transactions`;
DROP TABLE IF EXISTS `sales_trend`;
DROP TABLE IF EXISTS `scheduled_reports`;
DROP TABLE IF EXISTS `settings`;
DROP TABLE IF EXISTS `supplier_evaluation_history`;
DROP TABLE IF EXISTS `suppliers`;
DROP TABLE IF EXISTS `top_products`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `username` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(100) NOT NULL DEFAULT 'Staff',
  `department` varchar(100) DEFAULT 'General',
  `avatar_url` varchar(500) DEFAULT NULL,
  `status` enum('Active','Suspended') DEFAULT 'Active',
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `username`, `email`, `phone`, `password`, `role`, `department`, `avatar_url`, `status`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Sophie Laurent', NULL, 's.laurent@company.com', NULL, '$2a$10$iv7jiOYiOlhRGHM7smVEPuacDgTD3OQHi3hZ/eP5kZ9w14uw5psdO', 'Administrator', 'Management', NULL, 'Active', '2026-07-12 22:27:32', '2026-07-12 09:44:56', '2026-07-12 22:27:32'),
(2, 'Marcus Chen', NULL, 'm.chen@company.com', NULL, '$2a$10$iv7jiOYiOlhRGHM7smVEPuacDgTD3OQHi3hZ/eP5kZ9w14uw5psdO', 'Sales Manager', 'Sales', NULL, 'Active', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(3, 'Ana Reyes', NULL, 'a.reyes@company.com', NULL, '$2a$10$iv7jiOYiOlhRGHM7smVEPuacDgTD3OQHi3hZ/eP5kZ9w14uw5psdO', 'Purchaser', 'Procurement', NULL, 'Active', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(4, 'James Okonkwo', NULL, 'j.okonkwo@company.com', NULL, '$2a$10$iv7jiOYiOlhRGHM7smVEPuacDgTD3OQHi3hZ/eP5kZ9w14uw5psdO', 'Staff', 'Warehouse', NULL, 'Suspended', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(5, 'Rina Matsuda', NULL, 'r.matsuda@company.com', NULL, '$2a$10$iv7jiOYiOlhRGHM7smVEPuacDgTD3OQHi3hZ/eP5kZ9w14uw5psdO', 'Analyst', 'BI & Analytics', NULL, 'Active', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(6, 'Tyrone', 'tyrone', 'tyrone@company.com', NULL, '$2a$10$9rst8bNXCYbO7aDsa7/bT.oWzrroz.0faAzwtvX./sorAo8hC6sb.', 'Cashier', 'Sales', NULL, 'Active', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT '',
  `phone` varchar(50) DEFAULT '',
  `address` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `email`, `phone`, `address`, `created_at`, `updated_at`) VALUES
(1, 'Walk-in Customer', '', '', NULL, '2026-07-12 09:44:56', '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `type` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(100) DEFAULT 'Bell',
  `color` varchar(50) DEFAULT '#5B21B6',
  `bg` varchar(50) DEFAULT '#EDE9FE',
  `related_page` varchar(100) DEFAULT 'dashboard',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `description`, `icon`, `color`, `bg`, `related_page`, `is_read`, `created_at`) VALUES
(1, NULL, 'low_stock', 'Low Stock Alert', 'Wireless Earbuds X3 (ELEC-047) stock is below minimum threshold.', 'AlertTriangle', '#F59E0B', '#FFFBEB', 'inventory', 0, '2026-07-12 09:44:57'),
(2, NULL, 'new_order', 'New Purchase Order', 'PO-2026-0845 has been created for EcoSupply Net.', 'Truck', '#3B82F6', '#EFF6FF', 'purchase-orders', 0, '2026-07-12 09:44:57'),
(3, NULL, 'user_registered', 'New User Registration', 'Tyrone has been registered as Cashier in Sales department.', 'UserPlus', '#3B82F6', '#EFF6FF', 'users', 0, '2026-07-12 09:44:57'),
(4, NULL, 'admin_login', 'Admin Login Detected', 'Sophie Laurent logged in from IP 192.168.1.24.', 'ShieldCheck', '#5B21B6', '#EDE9FE', 'audit', 0, '2026-07-12 09:44:57'),
(5, NULL, 'supplier_update', 'Supplier Score Updated', 'TechSource Int\'l quality score updated to 94.', 'Star', '#F59E0B', '#FFFBEB', 'suppliers', 0, '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `sales`
--

CREATE TABLE `sales` (
  `id` int(11) NOT NULL,
  `receipt_number` varchar(50) NOT NULL,
  `customer_name` varchar(255) DEFAULT 'Walk-in Customer',
  `subtotal` decimal(12,2) DEFAULT 0.00,
  `discount` decimal(12,2) DEFAULT 0.00,
  `discount_type` varchar(20) DEFAULT 'percentage',
  `tax` decimal(12,2) DEFAULT 0.00,
  `total` decimal(12,2) DEFAULT 0.00,
  `payment_method` varchar(50) DEFAULT 'Cash',
  `amount_tendered` decimal(12,2) DEFAULT 0.00,
  `change_amount` decimal(12,2) DEFAULT 0.00,
  `status` enum('Completed','Pending','Cancelled','Refunded') DEFAULT 'Completed',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sales_items`
--

CREATE TABLE `sales_items` (
  `id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `unit_price` decimal(12,2) DEFAULT 0.00,
  `total_price` decimal(12,2) DEFAULT 0.00,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `payment_method` varchar(50) NOT NULL DEFAULT 'Cash',
  `amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `reference_number` varchar(100) DEFAULT '',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `id` int(11) NOT NULL,
  `reservation_number` varchar(50) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `customer_name` varchar(255) DEFAULT NULL,
  `customer_email` varchar(255) DEFAULT '',
  `customer_phone` varchar(50) DEFAULT '',
  `reservation_date` date DEFAULT NULL,
  `pickup_date` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` enum('Pending','Confirmed','Ready','Completed','Cancelled') DEFAULT 'Pending',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reservation_items`
--

CREATE TABLE `reservation_items` (
  `id` int(11) NOT NULL,
  `reservation_id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `unit_price` decimal(12,2) DEFAULT 0.00,
  `total_price` decimal(12,2) DEFAULT 0.00,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` int(11) NOT NULL,
  `log_id` varchar(50) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `role` varchar(100) DEFAULT NULL,
  `action` text DEFAULT NULL,
  `module` varchar(100) DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `result` enum('Success','Failed') DEFAULT 'Success',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `log_id`, `user_name`, `role`, `action`, `module`, `ip_address`, `result`, `created_at`) VALUES
(1, 'AUD-1284', 'Sophie Laurent', 'Admin', 'Updated supplier evaluation score', 'Supplier Eval.', '192.168.1.24', 'Success', '2026-07-12 09:44:57'),
(2, 'AUD-1283', 'Marcus Chen', 'Manager', 'Generated Q2 Sales Report (PDF)', 'Reports', '192.168.1.31', 'Success', '2026-07-12 09:44:57'),
(3, 'AUD-1282', 'System', 'System', 'Automated cloud backup completed', 'Cloud Sync', '10.0.0.1', 'Success', '2026-07-12 09:44:57'),
(4, 'AUD-1281', 'Ana Reyes', 'Purchaser', 'Created Purchase Order PO-2026-0845', 'Purchase Orders', '192.168.1.42', 'Success', '2026-07-12 09:44:57'),
(5, 'AUD-1280', 'James Okonkwo', 'Staff', 'Attempted unauthorized record deletion', 'Inventory', '192.168.1.18', 'Failed', '2026-07-12 09:44:57'),
(6, 'AUD-1279', 'Sophie Laurent', 'Admin', 'Added new user: Ana Reyes', 'User Mgmt.', '192.168.1.24', 'Success', '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `bi_insights`
--

CREATE TABLE `bi_insights` (
  `id` int(11) NOT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  `bg` varchar(50) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `confidence` int(11) DEFAULT 0,
  `tag` varchar(100) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bi_insights`
--

INSERT INTO `bi_insights` (`id`, `icon`, `color`, `bg`, `title`, `description`, `confidence`, `tag`, `created_at`) VALUES
(1, 'TrendingUp', '#22C55E', '#F0FDF4', 'Sales Forecast +18.4%', 'Q3 2026 revenue projected at $1.42M, driven by Electronics (+24%) and Apparel (+15%) category momentum based on 18-month trend analysis.', 87, 'Revenue', '2026-07-12 09:44:57'),
(2, 'AlertTriangle', '#F59E0B', '#FFFBEB', 'Inventory Stockout Risk', '6 SKUs in Electronics face 34% stockout probability within 14 days. Immediate reorder of ELEC-047 and TOOL-033 recommended.', 92, 'Inventory', '2026-07-12 09:44:57'),
(3, 'Star', '#5B21B6', '#EDE9FE', 'Top Product Opportunity', 'Wireless Earbuds X3 shows 3x demand spike. Increasing stock by 200 units projected to generate $42,000 in additional revenue this quarter.', 78, 'Merchandise', '2026-07-12 09:44:57'),
(4, 'ShieldCheck', '#3B82F6', '#EFF6FF', 'Supplier Risk Detected', 'GlobalTrade Co. shows -12% delivery performance decline over 90 days. Recommend qualifying alternative supplier within 30 days.', 84, 'Suppliers', '2026-07-12 09:44:57'),
(5, 'Target', '#EC4899', '#FDF2F8', 'Pricing Optimization', 'Premium Coffee Blend is price-inelastic. An 8% price increase maintains demand while adding $22,000 in quarterly gross margin.', 76, 'Pricing', '2026-07-12 09:44:57'),
(6, 'Zap', '#F97316', '#FFF7ED', 'Bundle Revenue Uplift', 'Electronics + Accessories bundle strategy predicts 27% conversion uplift, worth $128,000 in additional revenue next quarter.', 81, 'Strategy', '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `category_breakdown`
--

CREATE TABLE `category_breakdown` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `value` int(11) NOT NULL DEFAULT 0,
  `amount` bigint(20) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `category_breakdown`
--

INSERT INTO `category_breakdown` (`id`, `name`, `value`, `amount`) VALUES
(1, 'Electronics', 38, 1820000),
(2, 'Apparel', 24, 1152000),
(3, 'Groceries', 18, 864000),
(4, 'Furniture', 12, 576000),
(5, 'Others', 8, 384000);

-- --------------------------------------------------------

--
-- Table structure for table `cloud_backups`
--

CREATE TABLE `cloud_backups` (
  `id` int(11) NOT NULL,
  `backup_time` datetime DEFAULT current_timestamp(),
  `backup_type` varchar(100) DEFAULT NULL,
  `size` varchar(50) DEFAULT NULL,
  `duration` varchar(50) DEFAULT NULL,
  `status` enum('Success','Failed','In Progress') DEFAULT 'Success'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cloud_backups`
--

INSERT INTO `cloud_backups` (`id`, `backup_time`, `backup_type`, `size`, `duration`, `status`) VALUES
(1, '2026-07-09 07:00:00', 'Full Backup', '4.2 GB', '3m 18s', 'Success'),
(2, '2026-07-08 19:00:00', 'Incremental', '0.8 GB', '42s', 'Success'),
(3, '2026-07-08 07:00:00', 'Full Backup', '4.1 GB', '3m 04s', 'Success'),
(4, '2026-07-07 19:00:00', 'Incremental', '1.1 GB', '58s', 'Success'),
(5, '2026-07-07 07:00:00', 'Full Backup', '4.0 GB', '3m 22s', 'Success');

-- --------------------------------------------------------

--
-- Table structure for table `cloud_stats`
--

CREATE TABLE `cloud_stats` (
  `id` int(11) NOT NULL,
  `storage_used` varchar(50) DEFAULT '142 / 500 GB',
  `storage_total` int(11) DEFAULT 500,
  `last_backup` varchar(100) DEFAULT '07:00 UTC · Jul 9',
  `sync_status` varchar(50) DEFAULT 'Online',
  `backup_retention` varchar(50) DEFAULT '365 days'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cloud_stats`
--

INSERT INTO `cloud_stats` (`id`, `storage_used`, `storage_total`, `last_backup`, `sync_status`, `backup_retention`) VALUES
(1, '142 / 500 GB', 500, '07:00 UTC · Jul 9', 'Online', '365 days');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_items`
--

CREATE TABLE `inventory_items` (
  `id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `min_stock` int(11) NOT NULL DEFAULT 0,
  `max_stock` int(11) NOT NULL DEFAULT 0,
  `value` varchar(50) DEFAULT NULL,
  `status` enum('Healthy','Low','Critical') DEFAULT 'Healthy',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_items`
--

INSERT INTO `inventory_items` (`id`, `sku`, `name`, `category`, `stock`, `min_stock`, `max_stock`, `value`, `status`, `created_at`, `updated_at`) VALUES
(1, 'ELEC-001', 'MacBook Pro 14″', 'Electronics', 142, 50, 300, '$497,000', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(2, 'TOOL-033', 'Dyson V15 Vacuum', 'Tools', 28, 50, 200, '$16,800', 'Low', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(3, 'APRL-088', 'Leather Handbag Pro', 'Apparel', 12, 30, 150, '$7,200', 'Critical', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(4, 'ELEC-047', 'Wireless Earbuds X3', 'Electronics', 45, 60, 400, '$13,500', 'Low', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(5, 'GROC-112', 'Premium Coffee Blend', 'Groceries', 1240, 200, 2000, '$37,200', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(6, 'FURN-019', 'Office Desk Stand', 'Furniture', 31, 40, 120, '$4,650', 'Low', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(7, 'SKU-1001', 'Coca-Cola 1.5L', 'Beverages', 120, 24, 200, '$8640.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(8, 'SKU-1002', 'Pepsi 1.5L', 'Beverages', 95, 19, 200, '$6650.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(9, 'SKU-1003', 'Sprite 1.5L', 'Beverages', 80, 16, 200, '$5760.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(10, 'SKU-1004', 'Royal Orange 1.5L', 'Beverages', 90, 18, 200, '$6480.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(11, 'SKU-1005', 'Mountain Dew 1.5L', 'Beverages', 85, 17, 200, '$6120.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(12, 'SKU-1006', 'Lucky Me Pancit Canton Original', 'Food', 300, 60, 300, '$5400.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(13, 'SKU-1007', 'Lucky Me Beef', 'Food', 250, 50, 270, '$4500.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(14, 'SKU-1008', 'Lucky Me Kalamansi', 'Food', 280, 56, 300, '$5040.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(15, 'SKU-1009', 'Piattos Cheese', 'Snacks', 180, 36, 200, '$4500.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(16, 'SKU-1010', 'Nova Country Cheddar', 'Snacks', 170, 34, 190, '$3740.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(17, 'SKU-1011', 'Oishi Prawn Crackers', 'Snacks', 210, 42, 230, '$3150.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(18, 'SKU-1012', 'SkyFlakes', 'Snacks', 350, 70, 370, '$3500.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(19, 'SKU-1013', 'Oreo Vanilla', 'Snacks', 260, 52, 280, '$3900.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(20, 'SKU-1014', 'Gardenia Classic Bread', 'Bakery', 60, 12, 80, '$5400.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(21, 'SKU-1015', 'Bear Brand 33g', 'Dairy', 300, 60, 320, '$4800.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(22, 'SKU-1016', 'Alaska Evaporated Milk', 'Dairy', 170, 34, 190, '$6460.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(23, 'SKU-1017', 'Nescafe Classic 50g', 'Coffee', 80, 16, 100, '$9200.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(24, 'SKU-1018', 'Great Taste White', 'Coffee', 260, 52, 280, '$3640.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(25, 'SKU-1019', 'Colgate Toothpaste', 'Personal Care', 110, 22, 130, '$9790.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(26, 'SKU-1020', 'Closeup Red', 'Personal Care', 100, 20, 120, '$8500.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(27, 'SKU-1021', 'Safeguard White', 'Personal Care', 190, 38, 210, '$9880.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(28, 'SKU-1022', 'Palmolive Shampoo', 'Personal Care', 450, 90, 470, '$3600.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(29, 'SKU-1023', 'Head & Shoulders', 'Personal Care', 430, 86, 450, '$3870.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(30, 'SKU-1024', 'Century Tuna', 'Canned Goods', 140, 28, 160, '$5320.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(31, 'SKU-1025', 'Argentina Corned Beef', 'Canned Goods', 120, 24, 140, '$5040.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(32, 'SKU-1026', '555 Sardines', 'Canned Goods', 170, 34, 190, '$4760.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(33, 'SKU-1027', 'Mega Sardines', 'Canned Goods', 180, 36, 200, '$4680.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(34, 'SKU-1028', 'C2 Green Tea', 'Beverages', 160, 32, 180, '$4000.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(35, 'SKU-1029', 'Zesto Orange', 'Beverages', 250, 50, 270, '$3000.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(36, 'SKU-1030', 'Minute Maid Orange', 'Beverages', 90, 18, 110, '$3150.00', 'Healthy', '2026-07-12 09:44:56', '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `kpis`
--

CREATE TABLE `kpis` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `value` decimal(10,1) NOT NULL DEFAULT 0.0,
  `target` decimal(10,1) NOT NULL DEFAULT 0.0,
  `unit` varchar(20) DEFAULT '',
  `color` varchar(50) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kpis`
--

INSERT INTO `kpis` (`id`, `name`, `value`, `target`, `unit`, `color`, `created_at`, `updated_at`) VALUES
(1, 'Sales Target Achievement', 94.0, 100.0, '%', '#5B21B6', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(2, 'Gross Margin Rate', 42.0, 45.0, '%', '#22C55E', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(3, 'Inventory Turnover', 7.2, 8.0, '×', '#F59E0B', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(4, 'Supplier On-Time Rate', 88.0, 95.0, '%', '#3B82F6', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(5, 'Order Fulfillment Rate', 97.0, 99.0, '%', '#8B5CF6', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(6, 'Customer Satisfaction', 4.6, 5.0, '/5.0', '#EC4899', '2026-07-12 09:44:57', '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `merchandise`
--

CREATE TABLE `merchandise` (
  `id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `price` decimal(12,2) DEFAULT 0.00,
  `cost` decimal(12,2) DEFAULT 0.00,
  `barcode` varchar(100) DEFAULT '',
  `stock` int(11) DEFAULT 0,
  `image` varchar(500) DEFAULT '',
  `status` enum('Active','Inactive','Discontinued') DEFAULT 'Active',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `merchandise`
--

INSERT INTO `merchandise` (`sku`, `name`, `description`, `category`, `price`, `cost`, `image`, `stock`, `status`) VALUES
('SKU-1001', 'Coca-Cola 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'coca-cola.jpg', 120, 'Active'),
('SKU-1002', 'Pepsi 1.5L', 'Soft Drink', 'Beverages', 70.00, 53.00, 'pepsi.jpg', 95, 'Active'),
('SKU-1003', 'Sprite 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'sprite.jpg', 80, 'Active'),
('SKU-1004', 'Royal Orange 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'royal.jpg', 90, 'Active'),
('SKU-1005', 'Mountain Dew 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'mountaindew.jpg', 85, 'Active'),
('SKU-1006', 'Lucky Me Pancit Canton Original', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-original.jpg', 300, 'Active'),
('SKU-1007', 'Lucky Me Beef', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-beef.jpg', 250, 'Active'),
('SKU-1008', 'Lucky Me Kalamansi', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-kalamansi.jpg', 280, 'Active'),
('SKU-1009', 'Piattos Cheese', 'Potato Chips', 'Snacks', 25.00, 18.00, 'piattos.jpg', 180, 'Active'),
('SKU-1010', 'Nova Country Cheddar', 'Corn Snack', 'Snacks', 22.00, 15.00, 'nova.jpg', 170, 'Active'),
('SKU-1011', 'Oishi Prawn Crackers', 'Snack', 'Snacks', 15.00, 10.00, 'oishi.jpg', 210, 'Active'),
('SKU-1012', 'SkyFlakes', 'Crackers', 'Snacks', 10.00, 7.00, 'skyflakes.jpg', 350, 'Active'),
('SKU-1013', 'Oreo Vanilla', 'Cookies', 'Snacks', 15.00, 10.00, 'oreo.jpg', 260, 'Active'),
('SKU-1014', 'Gardenia Classic Bread', 'Bread', 'Bakery', 90.00, 72.00, 'gardenia.jpg', 60, 'Active'),
('SKU-1015', 'Bear Brand 33g', 'Milk', 'Dairy', 16.00, 11.00, 'bearbrand.jpg', 300, 'Active'),
('SKU-1016', 'Alaska Evaporated Milk', 'Milk', 'Dairy', 38.00, 30.00, 'alaska.jpg', 170, 'Active'),
('SKU-1017', 'Nescafe Classic 50g', 'Coffee', 'Coffee', 115.00, 95.00, 'nescafe.jpg', 80, 'Active'),
('SKU-1018', 'Great Taste White', 'Coffee', 'Coffee', 14.00, 10.00, 'greattaste.jpg', 260, 'Active'),
('SKU-1019', 'Colgate Toothpaste', 'Toothpaste', 'Personal Care', 89.00, 70.00, 'colgate.jpg', 110, 'Active'),
('SKU-1020', 'Closeup Red', 'Toothpaste', 'Personal Care', 85.00, 67.00, 'closeup.jpg', 100, 'Active'),
('SKU-1021', 'Safeguard White', 'Soap', 'Personal Care', 52.00, 40.00, 'safeguard.jpg', 190, 'Active'),
('SKU-1022', 'Palmolive Shampoo', 'Shampoo', 'Personal Care', 8.00, 5.50, 'palmolive.jpg', 450, 'Active'),
('SKU-1023', 'Head & Shoulders', 'Shampoo', 'Personal Care', 9.00, 6.50, 'headshoulders.jpg', 430, 'Active'),
('SKU-1024', 'Century Tuna', 'Canned Goods', 'Canned Goods', 38.00, 29.00, 'centurytuna.jpg', 140, 'Active'),
('SKU-1025', 'Argentina Corned Beef', 'Canned Goods', 'Canned Goods', 42.00, 33.00, 'argentina.jpg', 120, 'Active'),
('SKU-1026', '555 Sardines', 'Canned Goods', 'Canned Goods', 28.00, 20.00, '555sardines.jpg', 170, 'Active'),
('SKU-1027', 'Mega Sardines', 'Canned Goods', 'Canned Goods', 26.00, 19.00, 'megasardines.jpg', 180, 'Active'),
('SKU-1028', 'C2 Green Tea', 'Tea', 'Beverages', 25.00, 18.00, 'c2.jpg', 160, 'Active'),
('SKU-1029', 'Zesto Orange', 'Juice', 'Beverages', 12.00, 8.00, 'zesto.jpg', 250, 'Active'),
('SKU-1030', 'Minute Maid Orange', 'Juice', 'Beverages', 35.00, 27.00, 'minutemaid.jpg', 90, 'Active');

-- --------------------------------------------------------

--
-- Table structure for table `purchase_orders`
--

CREATE TABLE `purchase_orders` (
  `id` int(11) NOT NULL,
  `order_id` varchar(50) NOT NULL,
  `supplier_name` varchar(255) NOT NULL,
  `order_date` date DEFAULT NULL,
  `expected_delivery` date DEFAULT NULL,
  `amount` varchar(50) DEFAULT NULL,
  `items_count` int(11) DEFAULT 0,
  `status` enum('Draft','Pending','Confirmed','In Transit','Delivered','Cancelled','Overdue') DEFAULT 'Draft',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `purchase_orders`
--

INSERT INTO `purchase_orders` (`id`, `order_id`, `supplier_name`, `order_date`, `expected_delivery`, `amount`, `items_count`, `status`, `created_at`, `updated_at`) VALUES
(1, 'PO-2026-0841', 'TechSource Int\'l', '2026-07-01', '2026-07-15', '$48,200', 12, 'Confirmed', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(2, 'PO-2026-0842', 'FastLogix Supply', '2026-07-02', '2026-07-18', '$22,800', 8, 'In Transit', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(3, 'PO-2026-0843', 'PremiumCo Dist.', '2026-07-03', '2026-07-20', '$91,500', 24, 'Pending', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(4, 'PO-2026-0844', 'GlobalTrade Co.', '2026-07-05', '2026-07-25', '$15,400', 6, 'Pending', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(5, 'PO-2026-0845', 'EcoSupply Net.', '2026-07-06', '2026-07-28', '$8,700', 18, 'Draft', '2026-07-12 09:44:56', '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `report_types`
--

CREATE TABLE `report_types` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  `bg` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `report_types`
--

INSERT INTO `report_types` (`id`, `name`, `description`, `icon`, `color`, `bg`) VALUES
(1, 'Sales Report', 'Monthly & quarterly sales analysis with trends', 'ShoppingCart', '#5B21B6', '#EDE9FE'),
(2, 'Supplier Report', 'Vendor performance, ratings & evaluation', 'Truck', '#3B82F6', '#EFF6FF'),
(3, 'Inventory Report', 'Stock levels, turnover & valuation summary', 'Boxes', '#F59E0B', '#FFFBEB'),
(4, 'KPI Report', 'Key performance indicator summary dashboard', 'Activity', '#22C55E', '#F0FDF4'),
(5, 'BI Report', 'AI-driven forecasts & business intelligence', 'Brain', '#8B5CF6', '#F5F3FF'),
(6, 'Profit & Loss', 'P&L statement with category breakdowns', 'DollarSign', '#EF4444', '#FEF2F2');

-- --------------------------------------------------------

--
-- Table structure for table `revenue_forecast`
--

CREATE TABLE `revenue_forecast` (
  `id` int(11) NOT NULL,
  `month_label` varchar(50) NOT NULL,
  `forecast_value` int(11) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `revenue_forecast`
--

INSERT INTO `revenue_forecast` (`id`, `month_label`, `forecast_value`, `sort_order`) VALUES
(1, 'Jul \'26', 471, 1),
(2, 'Aug \'26', 505, 2),
(3, 'Sep \'26', 443, 3),
(4, 'Oct \'26', 536, 4),
(5, 'Nov \'26', 584, 5),
(6, 'Dec \'26', 632, 6),
(7, 'Jan \'27', 598, 7),
(8, 'Feb \'27', 631, 8),
(9, 'Mar \'27', 618, 9),
(10, 'Apr \'27', 672, 10),
(11, 'May \'27', 714, 11),
(12, 'Jun \'27', 698, 12);

-- --------------------------------------------------------

--
-- Table structure for table `sales_transactions`
--

CREATE TABLE `sales_transactions` (
  `id` int(11) NOT NULL,
  `customer_name` varchar(255) DEFAULT NULL,
  `product_name` varchar(255) NOT NULL,
  `sku` varchar(50) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `unit_price` decimal(12,2) DEFAULT 0.00,
  `total_amount` decimal(12,2) DEFAULT 0.00,
  `status` enum('Completed','Pending','Cancelled') DEFAULT 'Completed',
  `transaction_date` datetime DEFAULT current_timestamp(),
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sales_transactions`
--

INSERT INTO `sales_transactions` (`id`, `customer_name`, `product_name`, `sku`, `category`, `quantity`, `unit_price`, `total_amount`, `status`, `transaction_date`, `created_at`) VALUES
(1, 'Test Customer', 'Test Product', 'TEST-001', 'Electronics', 2, 250.00, 500.00, 'Completed', '2026-07-12 10:54:23', '2026-07-12 10:54:23'),
(2, 'tyrone ', 'alariao', 'asd', 'asd', 1, 0.02, 0.02, 'Completed', '2026-07-12 11:13:04', '2026-07-12 11:13:04');

-- --------------------------------------------------------

--
-- Table structure for table `sales_trend`
--

CREATE TABLE `sales_trend` (
  `id` int(11) NOT NULL,
  `year` int(11) NOT NULL,
  `month_number` int(11) NOT NULL,
  `month_name` varchar(10) NOT NULL,
  `sales` int(11) NOT NULL DEFAULT 0,
  `revenue` int(11) NOT NULL DEFAULT 0,
  `profit` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sales_trend`
--

INSERT INTO `sales_trend` (`id`, `year`, `month_number`, `month_name`, `sales`, `revenue`, `profit`) VALUES
(1, 2026, 1, 'Jan', 284, 312, 68),
(2, 2026, 2, 'Feb', 318, 347, 79),
(3, 2026, 3, 'Mar', 295, 324, 72),
(4, 2026, 4, 'Apr', 342, 378, 88),
(5, 2026, 5, 'May', 381, 419, 96),
(6, 2026, 6, 'Jun', 364, 401, 91),
(7, 2026, 7, 'Jul', 428, 471, 112),
(8, 2026, 8, 'Aug', 459, 505, 124),
(9, 2026, 9, 'Sep', 402, 443, 103),
(10, 2026, 10, 'Oct', 487, 536, 131),
(11, 2026, 11, 'Nov', 531, 584, 147),
(12, 2026, 12, 'Dec', 574, 632, 162);

-- --------------------------------------------------------

--
-- Table structure for table `scheduled_reports`
--

CREATE TABLE `scheduled_reports` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `frequency` varchar(255) DEFAULT NULL,
  `recipients` varchar(500) DEFAULT NULL,
  `format` varchar(50) DEFAULT NULL,
  `next_run` date DEFAULT NULL,
  `status` enum('Active','Paused','Disabled') DEFAULT 'Active',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `scheduled_reports`
--

INSERT INTO `scheduled_reports` (`id`, `name`, `frequency`, `recipients`, `format`, `next_run`, `status`, `created_at`) VALUES
(1, 'Weekly Sales Summary', 'Every Monday · 08:00 UTC', 'team@company.com', 'PDF + Excel', '2026-07-14', 'Active', '2026-07-12 09:44:57'),
(2, 'Monthly KPI Dashboard', '1st of month · 07:00 UTC', 'management@company.com', 'PDF', '2026-08-01', 'Active', '2026-07-12 09:44:57'),
(3, 'Supplier Performance', 'Every Friday · 17:00 UTC', 'procurement@company.com', 'Excel', '2026-07-11', 'Active', '2026-07-12 09:44:57'),
(4, 'Low Stock Alert', 'Daily · 09:00 UTC', 'warehouse@company.com', 'Email', '2026-07-10', 'Active', '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `key_name` varchar(255) NOT NULL,
  `value` text DEFAULT NULL,
  `category` varchar(100) DEFAULT 'general',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `key_name`, `value`, `category`, `created_at`, `updated_at`) VALUES
(1, 'company_name', 'MerchandisingMS', 'general', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(2, 'app_version', 'v2.1', 'general', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(3, 'edition', 'SME Edition', 'general', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(4, 'currency', 'USD', 'display', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(5, 'timezone', 'UTC', 'display', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(6, 'date_format', 'MMM DD, YYYY', 'display', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(7, 'email_notifications', 'true', 'notifications', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(8, 'low_stock_alerts', 'true', 'notifications', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(9, 'cloud_sync_enabled', 'true', 'cloud', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(10, 'backup_frequency', 'daily', 'cloud', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(11, 'backup_retention_days', '365', 'cloud', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(12, 'auto_backup_time', '07:00', 'cloud', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(13, 'session_timeout', '24', 'security', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(14, 'two_factor_auth', 'false', 'security', '2026-07-12 09:44:57', '2026-07-12 09:44:57'),
(15, 'password_min_length', '8', 'security', '2026-07-12 09:44:57', '2026-07-12 09:44:57');

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `contact_person` varchar(255) DEFAULT '',
  `email` varchar(255) DEFAULT '',
  `phone` varchar(50) DEFAULT '',
  `category` varchar(100) DEFAULT 'Mixed',
  `quality_score` int(11) DEFAULT 80,
  `delivery_score` int(11) DEFAULT 80,
  `cost_score` int(11) DEFAULT 80,
  `reliability_score` int(11) DEFAULT 80,
  `rating` decimal(3,1) DEFAULT 4.0,
  `annual_spend` varchar(50) DEFAULT '0',
  `status` enum('Excellent','Good','Review','Suspended') DEFAULT 'Good',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `contact_person`, `email`, `phone`, `category`, `quality_score`, `delivery_score`, `cost_score`, `reliability_score`, `rating`, `annual_spend`, `status`, `created_at`, `updated_at`) VALUES
(1, 'TechSource Int\'l', 'James Liu', 'james@techsource.com', '+1-555-0101', 'Electronics', 94, 91, 87, 96, 4.8, '$2.4M', 'Excellent', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(2, 'GlobalTrade Co.', 'Maria Santos', 'maria@globaltrade.com', '+1-555-0102', 'Mixed', 78, 84, 92, 80, 3.9, '$980K', 'Good', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(3, 'FastLogix Supply', 'Raj Patel', 'raj@fastlogix.com', '+1-555-0103', 'Mixed', 87, 97, 74, 89, 4.4, '$1.7M', 'Excellent', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(4, 'PremiumCo Dist.', 'Anna Weber', 'anna@premiumco.com', '+1-555-0104', 'Mixed', 97, 93, 71, 98, 4.9, '$3.1M', 'Excellent', '2026-07-12 09:44:56', '2026-07-12 09:44:56'),
(5, 'EcoSupply Net.', 'David Kim', 'david@ecosupply.com', '+1-555-0105', 'Mixed', 83, 76, 89, 81, 4.0, '$620K', 'Review', '2026-07-12 09:44:56', '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `supplier_evaluation_history`
--

CREATE TABLE `supplier_evaluation_history` (
  `id` int(11) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `month_name` varchar(10) NOT NULL,
  `month_number` int(11) NOT NULL,
  `year` int(11) NOT NULL,
  `score` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `supplier_evaluation_history`
--

INSERT INTO `supplier_evaluation_history` (`id`, `supplier_id`, `month_name`, `month_number`, `year`, `score`, `created_at`) VALUES
(1, 1, 'Feb', 2, 2026, 80, '2026-07-12 09:44:56'),
(2, 1, 'Mar', 3, 2026, 83, '2026-07-12 09:44:56'),
(3, 1, 'Apr', 4, 2026, 85, '2026-07-12 09:44:56'),
(4, 1, 'May', 5, 2026, 82, '2026-07-12 09:44:56'),
(5, 1, 'Jun', 6, 2026, 87, '2026-07-12 09:44:56'),
(6, 1, 'Jul', 7, 2026, 90, '2026-07-12 09:44:56'),
(7, 2, 'Feb', 2, 2026, 75, '2026-07-12 09:44:56'),
(8, 2, 'Mar', 3, 2026, 78, '2026-07-12 09:44:56'),
(9, 2, 'Apr', 4, 2026, 80, '2026-07-12 09:44:56'),
(10, 2, 'May', 5, 2026, 77, '2026-07-12 09:44:56'),
(11, 2, 'Jun', 6, 2026, 82, '2026-07-12 09:44:56'),
(12, 2, 'Jul', 7, 2026, 84, '2026-07-12 09:44:56');

-- --------------------------------------------------------

--
-- Table structure for table `top_products`
--

CREATE TABLE `top_products` (
  `id` int(11) NOT NULL,
  `rank_position` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `units_sold` int(11) DEFAULT 0,
  `revenue` varchar(50) DEFAULT NULL,
  `margin` varchar(20) DEFAULT NULL,
  `stock_level` int(11) DEFAULT 0,
  `trend` enum('up','down','stable') DEFAULT 'stable'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `top_products`
--

INSERT INTO `top_products` (`id`, `rank_position`, `name`, `sku`, `category`, `units_sold`, `revenue`, `margin`, `stock_level`, `trend`) VALUES
(1, 1, 'MacBook Pro 14″', 'ELEC-001', 'Electronics', 842, '$1,684,000', '22%', 142, 'up'),
(2, 2, 'Nike Air Max 270', 'APRL-021', 'Apparel', 1204, '$120,400', '48%', 380, 'up'),
(3, 3, 'Ergonomic Chair Pro', 'FURN-007', 'Furniture', 318, '$95,400', '35%', 64, 'stable'),
(4, 4, 'Premium Coffee Blend', 'GROC-112', 'Groceries', 2840, '$85,200', '62%', 1240, 'up'),
(5, 5, 'Dyson V15 Vacuum', 'TOOL-033', 'Tools', 196, '$117,600', '18%', 28, 'down');

-- --------------------------------------------------------

--
-- Indexes for dumped tables
--

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_username` (`username`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_status` (`status`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_customers_email` (`email`),
  ADD KEY `idx_customers_phone` (`phone`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notifications_user_id` (`user_id`),
  ADD KEY `idx_notifications_is_read` (`is_read`),
  ADD KEY `idx_notifications_created_at` (`created_at`);

--
-- Indexes for table `sales`
--
ALTER TABLE `sales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `receipt_number` (`receipt_number`),
  ADD KEY `idx_sales_created_at` (`created_at`),
  ADD KEY `idx_sales_status` (`status`),
  ADD KEY `idx_sales_payment_method` (`payment_method`);

--
-- Indexes for table `sales_items`
--
ALTER TABLE `sales_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_sales_items_sale_id` (`sale_id`),
  ADD KEY `idx_sales_items_sku` (`sku`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_payments_sale_id` (`sale_id`);

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reservation_number` (`reservation_number`),
  ADD KEY `idx_reservations_customer_id` (`customer_id`),
  ADD KEY `idx_reservations_status` (`status`),
  ADD KEY `idx_reservations_created_at` (`created_at`);

--
-- Indexes for table `reservation_items`
--
ALTER TABLE `reservation_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_reservation_items_reservation_id` (`reservation_id`),
  ADD KEY `idx_reservation_items_sku` (`sku`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `bi_insights`
--
ALTER TABLE `bi_insights`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `category_breakdown`
--
ALTER TABLE `category_breakdown`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_name` (`name`);

--
-- Indexes for table `cloud_backups`
--
ALTER TABLE `cloud_backups`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cloud_stats`
--
ALTER TABLE `cloud_stats`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventory_items`
--
ALTER TABLE `inventory_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`);

--
-- Indexes for table `kpis`
--
ALTER TABLE `kpis`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `merchandise`
--
ALTER TABLE `merchandise`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`);

--
-- Indexes for table `purchase_orders`
--
ALTER TABLE `purchase_orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_id` (`order_id`);

--
-- Indexes for table `report_types`
--
ALTER TABLE `report_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_name` (`name`);

--
-- Indexes for table `revenue_forecast`
--
ALTER TABLE `revenue_forecast`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `sales_transactions`
--
ALTER TABLE `sales_transactions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `sales_trend`
--
ALTER TABLE `sales_trend`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_year_month` (`year`,`month_number`);

--
-- Indexes for table `scheduled_reports`
--
ALTER TABLE `scheduled_reports`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `key_name` (`key_name`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `supplier_evaluation_history`
--
ALTER TABLE `supplier_evaluation_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `supplier_id` (`supplier_id`);

--
-- Indexes for table `top_products`
--
ALTER TABLE `top_products`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

ALTER TABLE `users` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `customers` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;
ALTER TABLE `notifications` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `sales` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `sales_items` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `payments` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `reservations` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `reservation_items` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `audit_logs` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `bi_insights` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `category_breakdown` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `cloud_backups` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `cloud_stats` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;
ALTER TABLE `inventory_items` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;
ALTER TABLE `kpis` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `merchandise` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;
ALTER TABLE `purchase_orders` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `report_types` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `revenue_forecast` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;
ALTER TABLE `sales_transactions` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
ALTER TABLE `sales_trend` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;
ALTER TABLE `scheduled_reports` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;
ALTER TABLE `settings` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;
ALTER TABLE `suppliers` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `supplier_evaluation_history` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;
ALTER TABLE `top_products` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `sales_items`
--
ALTER TABLE `sales_items`
  ADD CONSTRAINT `sales_items_ibfk_1` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reservations`
--
ALTER TABLE `reservations`
  ADD CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `reservation_items`
--
ALTER TABLE `reservation_items`
  ADD CONSTRAINT `reservation_items_ibfk_1` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `supplier_evaluation_history`
--
ALTER TABLE `supplier_evaluation_history`
  ADD CONSTRAINT `supplier_evaluation_history_ibfk_1` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
