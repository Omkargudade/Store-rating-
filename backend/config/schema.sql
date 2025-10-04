-- Create database
CREATE DATABASE IF NOT EXISTS store_rating_db;
USE store_rating_db;


-- Users table
CREATE TABLE IF NOT EXISTS users (
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(60) NOT NULL,
   email VARCHAR(255) UNIQUE NOT NULL,
   password VARCHAR(255) NOT NULL,
   address TEXT,
   role ENUM('admin', 'user', 'store_owner') NOT NULL DEFAULT 'user',
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
   INDEX idx_email (email),
   INDEX idx_role (role)
);


-- Stores table
CREATE TABLE IF NOT EXISTS stores (
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   email VARCHAR(255) UNIQUE NOT NULL,
   address TEXT NOT NULL,
   owner_id INT,
   average_rating DECIMAL(3,2) DEFAULT 0.00,
   total_ratings INT DEFAULT 0,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
   FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
   INDEX idx_name (name),
   INDEX idx_email (email),
   INDEX idx_owner (owner_id),
   INDEX idx_rating (average_rating)
);


-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
   id INT AUTO_INCREMENT PRIMARY KEY,
   user_id INT NOT NULL,
   store_id INT NOT NULL,
   rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
   comment TEXT,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
   FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
   UNIQUE KEY unique_user_store_rating (user_id, store_id),
   INDEX idx_user (user_id),
   INDEX idx_store (store_id),
   INDEX idx_rating (rating)
);


-- Create triggers to update store average rating
DELIMITER //


CREATE TRIGGER update_store_rating_after_insert
AFTER INSERT ON ratings
FOR EACH ROW
BEGIN
   UPDATE stores
   SET
       average_rating = (
           SELECT AVG(rating)
           FROM ratings
           WHERE store_id = NEW.store_id
       ),
       total_ratings = (
           SELECT COUNT(*)
           FROM ratings
           WHERE store_id = NEW.store_id
       )
   WHERE id = NEW.store_id;
END//


CREATE TRIGGER update_store_rating_after_update
AFTER UPDATE ON ratings
FOR EACH ROW
BEGIN
   UPDATE stores
   SET
       average_rating = (
           SELECT AVG(rating)
           FROM ratings
           WHERE store_id = NEW.store_id
       ),
       total_ratings = (
           SELECT COUNT(*)
           FROM ratings
           WHERE store_id = NEW.store_id
       )
   WHERE id = NEW.store_id;
END//


CREATE TRIGGER update_store_rating_after_delete
AFTER DELETE ON ratings
FOR EACH ROW
BEGIN
   UPDATE stores
   SET
       average_rating = COALESCE((
           SELECT AVG(rating)
           FROM ratings
           WHERE store_id = OLD.store_id
       ), 0.00),
       total_ratings = (
           SELECT COUNT(*)
           FROM ratings
           WHERE store_id = OLD.store_id
       )
   WHERE id = OLD.store_id;
END//


DELIMITER ;


-- Insert default admin user (password: Admin@123)
INSERT INTO users (name, email, password, address, role) VALUES
('System Administrator', 'admin@storerating.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '123 Admin Street, Admin City', 'admin')
ON DUPLICATE KEY UPDATE name = name;


-- Insert sample stores for testing
INSERT INTO stores (name, email, address) VALUES
('Tech Store Pro', 'contact@techstorepro.com', '456 Technology Avenue, Tech City, TC 12345'),
('Fashion Hub', 'info@fashionhub.com', '789 Style Boulevard, Fashion District, FD 67890'),
('Grocery Plus', 'support@groceryplus.com', '321 Market Street, Downtown, DT 54321')
ON DUPLICATE KEY UPDATE name = name;
