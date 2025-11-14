// Sử dụng API đồng bộ của expo-sqlite (expo-sqlite v16+)
import * as SQLite from 'expo-sqlite';
import { defaultCategories, defaultAdmin, sampleProducts } from '../data/sampleData';

// Mở hoặc tạo database
const db = SQLite.openDatabaseSync('foodapp.db');

// Helper function để parse cart JSON
const parseCart = (cartJson) => {
    if (!cartJson) return [];
    try {
        return JSON.parse(cartJson);
    } catch (e) {
        return [];
    }
};

// Helper function để parse items JSON
const parseItems = (itemsJson) => {
    if (!itemsJson) return [];
    try {
        return JSON.parse(itemsJson);
    } catch (e) {
        return [];
    }
};

/**
 * Khởi tạo database và tạo các bảng nếu chưa tồn tại
 */
export const initDB = () => {
    try {
        // Tạo bảng Users
        db.execSync(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                cart TEXT DEFAULT '[]',
                address TEXT,
                phone TEXT
            );
        `);

        // Migration: Thêm cột cart, address, phone, avatar nếu chưa có
        try {
            db.execSync("ALTER TABLE users ADD COLUMN cart TEXT DEFAULT '[]';");
        } catch (e) { }
        try {
            db.execSync("ALTER TABLE users ADD COLUMN address TEXT;");
        } catch (e) { }
        try {
            db.execSync("ALTER TABLE users ADD COLUMN phone TEXT;");
        } catch (e) { }
        try {
            db.execSync("ALTER TABLE users ADD COLUMN avatar TEXT;");
        } catch (e) { }

        // Tạo bảng Products
        db.execSync(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY NOT NULL,
                name TEXT NOT NULL,
                price REAL NOT NULL,
                description TEXT,
                image TEXT,
                category TEXT DEFAULT 'Món chính'
            );
        `);

        // Migration: Thêm cột category nếu chưa có
        try {
            db.execSync("ALTER TABLE products ADD COLUMN category TEXT DEFAULT 'Món chính';");
        } catch (e) { }
        
        // Migration: Thêm cột isSample nếu chưa có (1 = sản phẩm mẫu, 0 = đã xóa hoặc user tự thêm)
        try {
            db.execSync("ALTER TABLE products ADD COLUMN isSample INTEGER DEFAULT 0;");
        } catch (e) { }

        // Tạo bảng Orders
        db.execSync(`
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY NOT NULL,
                userId INTEGER NOT NULL,
                date TEXT NOT NULL,
                total REAL NOT NULL,
                items TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                address TEXT,
                phone TEXT,
                FOREIGN KEY (userId) REFERENCES users(id)
            );
        `);

        // Migration: Thêm cột status, address, phone nếu chưa có
        try {
            db.execSync("ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'pending';");
        } catch (e) { }
        try {
            db.execSync("ALTER TABLE orders ADD COLUMN address TEXT;");
        } catch (e) { }
        try {
            db.execSync("ALTER TABLE orders ADD COLUMN phone TEXT;");
        } catch (e) { }

        // Tạo bảng Categories
        db.execSync(`
            CREATE TABLE IF NOT EXISTS categories (
                id INTEGER PRIMARY KEY NOT NULL,
                name TEXT NOT NULL UNIQUE,
                description TEXT
            );
        `);

        // Thêm danh mục mặc định nếu chưa có
        const categoryCount = db.getFirstSync('SELECT COUNT(*) as count FROM categories;');
        if (categoryCount?.count === 0) {
            for (const cat of defaultCategories) {
                try {
                    db.runSync('INSERT INTO categories (name, description) VALUES (?, ?);', cat);
                } catch (e) { }
            }
        }

        try {
            const sampleProductNames = new Set(sampleProducts.map(sp => sp[0]));
            const hasSampleProducts = db.getFirstSync('SELECT COUNT(*) as count FROM products WHERE isSample = 1;');
            
            // Nếu chưa có sản phẩm nào có isSample = 1, thì đây là lần đầu migration
            // Set tất cả sản phẩm mẫu = 1
            if (hasSampleProducts?.count === 0) {
                const allProducts = db.getAllSync('SELECT id, name FROM products;');
                for (const product of allProducts) {
                    if (sampleProductNames.has(product.name)) {
                        db.runSync('UPDATE products SET isSample = 1 WHERE id = ?;', [product.id]);
                    }
                }
            }
            // Nếu đã có sản phẩm với isSample = 1, thì migration đã chạy rồi
            // KHÔNG restore lại sản phẩm có isSample = 0 (đã bị user xóa)
        } catch (e) {
            console.error('Error migrating sample products isSample flag:', e);
        }

        console.log('✅ Database initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing database:', error);
        throw error;
    }
};

// Khởi tạo database ngay khi module được import
// Điều này đảm bảo bảng được tạo TRƯỚC KHI bất kỳ screen nào gọi database
initDB();

/**
 * Thêm tài khoản Admin mặc định và sản phẩm mẫu
 */
export const addDefaultAdmin = () => {
    try {
        // Kiểm tra admin đã tồn tại chưa
        const adminResult = db.getFirstSync('SELECT * FROM users WHERE email = ?;', [defaultAdmin.email]);
        if (!adminResult) {
            db.runSync(
                'INSERT INTO users (email, password, role) VALUES (?, ?, ?);',
                [defaultAdmin.email, defaultAdmin.password, defaultAdmin.role]
            );
            console.log('✅ Default admin created');
        }

        // Kiểm tra và thêm sản phẩm mẫu
        // CHỈ thêm những sản phẩm chưa tồn tại (không restore lại sản phẩm đã bị xóa)
        const existingProducts = db.getAllSync('SELECT name FROM products;');
        const existingProductNames = new Set(existingProducts.map(p => p.name));
        
        let addedCount = 0;
        for (const product of sampleProducts) {
            const [name, price, description, image, category] = product;
            
            // Chỉ thêm nếu sản phẩm chưa tồn tại
            // Nếu đã tồn tại (kể cả đã bị xóa với isSample = 0), KHÔNG restore lại
            if (!existingProductNames.has(name)) {
                try {
                    db.runSync(
                        'INSERT INTO products (name, price, description, image, category, isSample) VALUES (?, ?, ?, ?, ?, 1);',
                        [name, price, description, image, category]
                    );
                    addedCount++;
                } catch (e) {
                    console.error(`Error adding product ${name}:`, e);
                }
            }
        }
    } catch (error) {
        console.error('❌ Error adding default admin:', error);
        throw error;
    }
};

/**
 * Reset và thêm lại tất cả sản phẩm mẫu (xóa tất cả sản phẩm hiện có và thêm lại)
 * CẢNH BÁO: Hàm này sẽ xóa TẤT CẢ sản phẩm trong database!
 */
export const resetSampleProducts = () => {
    try {
        // Xóa tất cả sản phẩm
        db.runSync('DELETE FROM products;');
        console.log('✅ All products deleted');
        
        // Thêm lại tất cả sản phẩm mẫu với isSample = 1
        for (const product of sampleProducts) {
            const [name, price, description, image, category] = product;
            db.runSync(
                'INSERT INTO products (name, price, description, image, category, isSample) VALUES (?, ?, ?, ?, ?, 1);',
                [name, price, description, image, category]
            );
        }
        console.log(`✅ Reset and added ${sampleProducts.length} sample products`);
    } catch (error) {
        console.error('❌ Error resetting sample products:', error);
        throw error;
    }
};

// === CÁC HÀM XỬ LÝ USER ===
export const addUser = (email, password) => {
    try {
        const result = db.runSync(
            "INSERT INTO users (email, password, role) VALUES (?, ?, 'user');",
            [email, password]
        );
        console.log('✅ User added with ID:', result.lastInsertRowId);
        return result;
    } catch (error) {
        console.error('❌ Error adding user:', error);
        throw error;
    }
};

export const getUser = (email, password) => {
    try {
        const user = db.getFirstSync('SELECT * FROM users WHERE email = ? AND password = ?;', [email, password]);
        if (user) {
            user.cart = parseCart(user.cart);
        }
        return user || null;
    } catch (error) {
        console.error('❌ Error getting user:', error);
        return null;
    }
};

export const getUserById = (userId) => {
    try {
        const user = db.getFirstSync('SELECT * FROM users WHERE id = ?;', [userId]);
        if (user) {
            user.cart = parseCart(user.cart);
        }
        return user || null;
    } catch (error) {
        console.error('❌ Error getting user by id:', error);
        return null;
    }
};

export const updatePassword = (userId, newPassword) => {
    try {
        const result = db.runSync('UPDATE users SET password = ? WHERE id = ?;', [newPassword, userId]);
        console.log('✅ Password updated, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error updating password:', error);
        throw error;
    }
};

export const updateUserProfile = (userId, address, phone, avatar) => {
    try {
        const result = db.runSync(
            'UPDATE users SET address = ?, phone = ?, avatar = ? WHERE id = ?;',
            [address || null, phone || null, avatar || null, userId]
        );
        console.log('✅ User profile updated, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error updating user profile:', error);
        throw error;
    }
};

export const getUserByEmail = (email) => {
    try {
        const user = db.getFirstSync('SELECT * FROM users WHERE email = ?;', [email]);
        if (user) {
            user.cart = parseCart(user.cart);
        }
        return user || null;
    } catch (error) {
        console.error('❌ Error getting user by email:', error);
        return null;
    }
};

// === CÁC HÀM XỬ LÝ PRODUCT ===
export const getProducts = () => {
    try {
        // Lấy tất cả sản phẩm, sau đó filter để loại bỏ sản phẩm mẫu đã bị xóa
        // Sản phẩm mẫu đã bị xóa: có tên trong sampleProducts VÀ isSample = 0
        const allRows = db.getAllSync('SELECT * FROM products;');
        
        // Tạo set tên các sản phẩm mẫu để kiểm tra nhanh
        const sampleProductNames = new Set(sampleProducts.map(sp => sp[0]));
        
        // Filter: loại bỏ sản phẩm có tên trong sampleProducts và isSample = 0 (đã bị xóa)
        const filteredRows = allRows.filter(product => {
            // Nếu là sản phẩm mẫu (tên trong sampleProducts) và isSample = 0, thì đã bị xóa -> không hiển thị
            if (sampleProductNames.has(product.name) && product.isSample === 0) {
                return false;
            }
            // Các trường hợp khác: hiển thị
            return true;
        });
        
        return filteredRows;
    } catch (error) {
        console.error('❌ Error getting products:', error);
        return [];
    }
};

export const deleteProduct = (id) => {
    try {
        // Lấy thông tin sản phẩm để kiểm tra
        const product = db.getFirstSync('SELECT name, isSample FROM products WHERE id = ?;', [id]);
        
        if (!product) {
            throw new Error('Sản phẩm không tồn tại');
        }
        
        // Tạo set tên các sản phẩm mẫu để kiểm tra
        const sampleProductNames = new Set(sampleProducts.map(sp => sp[0]));
        
        // Kiểm tra xem có phải sản phẩm mẫu không (dựa vào tên trong sampleProducts)
        const isSampleProduct = sampleProductNames.has(product.name);
        
        if (isSampleProduct) {
            // Nếu là sản phẩm mẫu, chỉ đánh dấu xóa (soft delete) bằng cách set isSample = 0
            const result = db.runSync('UPDATE products SET isSample = 0 WHERE id = ?;', [id]);
            console.log(`✅ Sample product "${product.name}" marked as deleted (isSample = 0), rows affected:`, result.changes);
            return result;
        } else {
            // Nếu không phải sản phẩm mẫu, xóa thật
            const result = db.runSync('DELETE FROM products WHERE id = ?;', [id]);
            console.log(`✅ Product "${product.name}" deleted, rows affected:`, result.changes);
            return result;
        }
    } catch (error) {
        console.error('❌ Error deleting product:', error);
        throw error;
    }
};

export const addProduct = (name, price, description, image, category) => {
    try {
        // Sản phẩm user tự thêm có isSample = 0 (hoặc NULL)
        const result = db.runSync(
            'INSERT INTO products (name, price, description, image, category, isSample) VALUES (?, ?, ?, ?, ?, 0);',
            [name, price, description || '', image || '', category || 'Món chính']
        );
        console.log('✅ Product added with ID:', result.lastInsertRowId);
        return result;
    } catch (error) {
        console.error('❌ Error adding product:', error);
        throw error;
    }
};

export const updateProduct = (id, name, price, description, image, category) => {
    try {
        const result = db.runSync(
            'UPDATE products SET name = ?, price = ?, description = ?, image = ?, category = ? WHERE id = ?;',
            [name, price, description || '', image || '', category || 'Món chính', id]
        );
        console.log('✅ Product updated, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error updating product:', error);
        throw error;
    }
};

export const getProductById = (id) => {
    try {
        const product = db.getFirstSync('SELECT * FROM products WHERE id = ?;', [id]);
        return product || null;
    } catch (error) {
        console.error('❌ Error getting product by id:', error);
        return null;
    }
};

export const getCategories = () => {
    try {
        const result = db.getAllSync('SELECT * FROM categories ORDER BY name;');
        return result;
    } catch (error) {
        console.error('❌ Error getting categories:', error);
        return [];
    }
};

export const addCategory = (name, description) => {
    try {
        const result = db.runSync(
            'INSERT INTO categories (name, description) VALUES (?, ?);',
            [name, description || '']
        );
        console.log('✅ Category added with ID:', result.lastInsertRowId);
        return result;
    } catch (error) {
        console.error('❌ Error adding category:', error);
        throw error;
    }
};

export const updateCategory = (id, name, description) => {
    try {
        const result = db.runSync(
            'UPDATE categories SET name = ?, description = ? WHERE id = ?;',
            [name, description || '', id]
        );
        console.log('✅ Category updated, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error updating category:', error);
        throw error;
    }
};

export const deleteCategory = (id) => {
    try {
        const result = db.runSync('DELETE FROM categories WHERE id = ?;', [id]);
        console.log('✅ Category deleted, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error deleting category:', error);
        throw error;
    }
};

export const getCategoryById = (id) => {
    try {
        const category = db.getFirstSync('SELECT * FROM categories WHERE id = ?;', [id]);
        return category || null;
    } catch (error) {
        console.error('❌ Error getting category by id:', error);
        return null;
    }
};

// === CÁC HÀM THỐNG KÊ (CHO ADMIN) ===
export const getDashboardStats = () => {
    try {
        const stats = {
            totalUsers: 0,
            totalProducts: 0,
            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            completedOrders: 0,
        };

        const userCount = db.getFirstSync('SELECT COUNT(*) as count FROM users WHERE role = ?;', ['user']);
        stats.totalUsers = userCount?.count || 0;

        // Chỉ đếm sản phẩm chưa bị xóa (giống logic trong getProducts)
        // Lấy tất cả sản phẩm và filter ra sản phẩm mẫu đã bị xóa
        const allProducts = db.getAllSync('SELECT name, isSample FROM products;');
        const sampleProductNames = new Set(sampleProducts.map(sp => sp[0]));
        const activeProducts = allProducts.filter(product => {
            // Loại bỏ sản phẩm mẫu đã bị xóa (tên trong sampleProducts và isSample = 0)
            if (sampleProductNames.has(product.name) && product.isSample === 0) {
                return false;
            }
            return true;
        });
        stats.totalProducts = activeProducts.length;

        const orderCount = db.getFirstSync('SELECT COUNT(*) as count FROM orders;');
        stats.totalOrders = orderCount?.count || 0;

        const revenue = db.getFirstSync('SELECT SUM(total) as total FROM orders WHERE status = ?;', ['completed']);
        stats.totalRevenue = revenue?.total || 0;

        const pendingCount = db.getFirstSync('SELECT COUNT(*) as count FROM orders WHERE status = ?;', ['pending']);
        stats.pendingOrders = pendingCount?.count || 0;

        const completedCount = db.getFirstSync('SELECT COUNT(*) as count FROM orders WHERE status = ?;', ['completed']);
        stats.completedOrders = completedCount?.count || 0;

        return stats;
    } catch (error) {
        console.error('❌ Error getting dashboard stats:', error);
        return {
            totalUsers: 0,
            totalProducts: 0,
            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            completedOrders: 0,
        };
    }
};

// === CÁC HÀM XỬ LÝ GIỎ HÀNG ===
export const getCart = (userId) => {
    try {
        const result = db.getFirstSync('SELECT cart FROM users WHERE id = ?;', [userId]);
        const cartJson = result?.cart;
        return parseCart(cartJson);
    } catch (error) {
        console.error('❌ Error getting cart:', error);
        return [];
    }
};

export const saveCart = (userId, cart) => {
    try {
        const cartJson = JSON.stringify(cart);
        const result = db.runSync('UPDATE users SET cart = ? WHERE id = ?;', [cartJson, userId]);
        console.log('✅ Cart saved, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error saving cart:', error);
        throw error;
    }
};

// === CÁC HÀM XỬ LÝ ĐƠN HÀNG ===
export const addOrder = (userId, date, total, items, address, phone) => {
    try {
        const itemsJson = JSON.stringify(items);

        // Thêm đơn hàng
        const result = db.runSync(
            "INSERT INTO orders (userId, date, total, items, status, address, phone) VALUES (?, ?, ?, ?, 'pending', ?, ?);",
            [userId, date, total, itemsJson, address || null, phone || null]
        );

        // Xóa giỏ hàng sau khi đặt hàng
        db.runSync("UPDATE users SET cart = '[]' WHERE id = ?;", [userId]);

        console.log('✅ Order added with ID:', result.lastInsertRowId);
        return result;
    } catch (error) {
        console.error('❌ Error adding order:', error);
        throw error;
    }
};

export const getUserOrders = (userId) => {
    try {
        const orders = db.getAllSync('SELECT * FROM orders WHERE userId = ? ORDER BY id DESC;', [userId]);
        return orders.map(order => ({
            ...order,
            items: parseItems(order.items)
        }));
    } catch (error) {
        console.error('❌ Error getting user orders:', error);
        return [];
    }
};

export const getAllOrders = () => {
    try {
        const orders = db.getAllSync(
            'SELECT o.*, u.email FROM orders o JOIN users u ON o.userId = u.id ORDER BY o.id DESC;'
        );
        return orders.map(order => ({
            ...order,
            items: parseItems(order.items)
        }));
    } catch (error) {
        console.error('❌ Error getting all orders:', error);
        return [];
    }
};

export const updateOrderStatus = (orderId, status) => {
    try {
        const result = db.runSync('UPDATE orders SET status = ? WHERE id = ?;', [status, orderId]);
        console.log('✅ Order status updated, rows affected:', result.changes);
        return result;
    } catch (error) {
        console.error('❌ Error updating order status:', error);
        throw error;
    }
};

export const getOrderById = (orderId) => {
    try {
        const order = db.getFirstSync(
            'SELECT o.*, u.email FROM orders o JOIN users u ON o.userId = u.id WHERE o.id = ?;',
            [orderId]
        );
        if (order) {
            order.items = parseItems(order.items);
        }
        return order || null;
    } catch (error) {
        console.error('❌ Error getting order by id:', error);
        return null;
    }
};
