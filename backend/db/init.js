const Database = require('better-sqlite3');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'coffee.db');
const db = new Database(DB_PATH);

// 启用外键
db.pragma('foreign_keys = ON');

// ─── 建表 ───────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER REFERENCES categories(id),
    name TEXT NOT NULL,
    subtitle TEXT DEFAULT '',
    price REAL NOT NULL,
    original_price REAL DEFAULT 0,
    image TEXT DEFAULT '',
    description TEXT DEFAULT '',
    specifications TEXT DEFAULT '',
    is_hot INTEGER DEFAULT 0,
    is_new INTEGER DEFAULT 0,
    status INTEGER DEFAULT 1,
    sales_count INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT DEFAULT '',
    role TEXT DEFAULT 'staff',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT DEFAULT '',
    user_phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    remark TEXT DEFAULT '',
    total_price REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    payment_status TEXT DEFAULT 'unpaid',
    payment_time TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    product_name TEXT NOT NULL,
    product_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    specs TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'staff',
    status INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// ─── 种子数据 ───────────────────────────────────────────
const catCount = db.prepare('SELECT count(*) as c FROM categories').get().c;
if (catCount === 0) {
  console.log('Seeding database...');

  // 分类
  const insertCat = db.prepare('INSERT INTO categories (name, sort_order) VALUES (?, ?)');
  const cats = [
    ['经典咖啡', 1],
    ['特调饮品', 2],
    ['茶饮系列', 3],
    ['甜点小食', 4],
    ['周边好物', 5],
  ];
  const catIds = {};
  for (const [name, order] of cats) {
    const r = insertCat.run(name, order);
    catIds[name] = r.lastInsertRowid;
  }

  // 商品
  const insertProd = db.prepare(`
    INSERT INTO products (category_id, name, subtitle, price, original_price, image, description, is_hot, is_new, sales_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const products = [
    // 经典咖啡
    [catIds['经典咖啡'], '美式咖啡', 'Americano · 无糖零卡', 22, 28, 'https://picsum.photos/seed/coffee1/400/400', '双份浓缩加水，清爽提神，适合重咖啡因爱好者。', 1, 0, 328],
    [catIds['经典咖啡'], '拿铁', 'Caffè Latte · 丝滑奶香', 26, 32, 'https://picsum.photos/seed/coffee2/400/400', '浓缩与蒸煮牛奶的经典碰撞，口感顺滑细腻。', 1, 0, 512],
    [catIds['经典咖啡'], '卡布奇诺', 'Cappuccino · 绵密奶泡', 26, 32, 'https://picsum.photos/seed/coffee3/400/400', '1/3浓缩+1/3蒸奶+1/3奶泡，绵密圆润。', 0, 0, 201],
    [catIds['经典咖啡'], '焦糖玛奇朵', 'Caramel Macchiato', 30, 36, 'https://picsum.photos/seed/coffee4/400/400', '香草糖浆打底，覆以焦糖酱，甜而不腻。', 1, 0, 287],
    [catIds['经典咖啡'], '摩卡', 'Caffè Mocha · 巧克力咖啡', 30, 36, 'https://picsum.photos/seed/coffee5/400/400', '浓缩+巧克力+蒸奶+鲜奶油，浓郁满足。', 0, 0, 156],
    [catIds['经典咖啡'], '冷萃咖啡', 'Cold Brew · 低温慢萃', 28, 34, 'https://picsum.photos/seed/coffee6/400/400', '12小时低温萃取，口感干净，带有坚果巧克力尾韵。', 0, 1, 89],

    // 特调饮品
    [catIds['特调饮品'], '生椰拿铁', 'Coconut Latte · 火爆全网', 28, 35, 'https://picsum.photos/seed/drink1/400/400', '冷萃咖啡+生椰乳，清爽甘甜，网红爆款。', 1, 0, 620],
    [catIds['特调饮品'], '燕麦拿铁', 'Oat Latte · 植物基', 28, 34, 'https://picsum.photos/seed/drink2/400/400', '燕麦奶+浓缩，乳糖不耐友好，谷物香。', 0, 1, 145],
    [catIds['特调饮品'], '桂花酒酿拿铁', 'Osmanthus Latte', 32, 38, 'https://picsum.photos/seed/drink3/400/400', '桂花糖浆+酒酿+拿铁，中西合璧，秋日限定。', 0, 1, 76],
    [catIds['特调饮品'], '杨枝甘露', 'Fruit Yogurt Drink', 26, 32, 'https://picsum.photos/seed/drink4/400/400', '芒果西柚椰奶，清爽热带风情。', 0, 0, 198],
    [catIds['特调饮品'], '柠檬气泡美式', 'Lemon Americano', 24, 30, 'https://picsum.photos/seed/drink5/400/400', '柠檬片+气泡水+浓缩，清爽解腻。', 1, 0, 234],

    // 茶饮系列
    [catIds['茶饮系列'], '茉莉奶绿', 'Jasmine Milk Tea', 22, 28, 'https://picsum.photos/seed/tea1/400/400', '茉莉花茶底+新鲜牛奶，清香解渴。', 0, 0, 167],
    [catIds['茶饮系列'], '伯爵红茶拿铁', 'Earl Grey Latte', 24, 30, 'https://picsum.photos/seed/tea2/400/400', '佛手柑伯爵红茶+蒸奶，经典英式风味。', 0, 0, 98],
    [catIds['茶饮系列'], '抹茶拿铁', 'Matcha Latte', 28, 34, 'https://picsum.photos/seed/tea3/400/400', '日式宇治抹茶+牛奶，微苦回甘。', 1, 0, 276],
    [catIds['茶饮系列'], '杨贵妃', 'Peach Oolong', 26, 32, 'https://picsum.photos/seed/tea4/400/400', '乌龙茶+白桃果肉，清甜回甘。', 0, 1, 134],

    // 甜点小食
    [catIds['甜点小食'], '提拉米苏', 'Tiramisu', 32, 38, 'https://picsum.photos/seed/dessert1/400/400', '意式经典，浓郁咖啡香，手指饼干层。', 1, 0, 189],
    [catIds['甜点小食'], '巴斯克芝士蛋糕', 'Basque Cheesecake', 28, 34, 'https://picsum.photos/seed/dessert2/400/400', '外焦里嫩，芝士香气浓郁，爆浆口感。', 0, 1, 212],
    [catIds['甜点小食'], '蓝莓芝士塔', 'Blueberry Cheesecake Tart', 26, 32, 'https://picsum.photos/seed/dessert3/400/400', '酥脆塔皮+蓝莓果酱+芝士，口感丰富。', 0, 0, 87],
    [catIds['甜点小食'], '司康套餐', 'Scone Set', 36, 45, 'https://picsum.photos/seed/dessert4/400/400', '英式司康2个+奶油果酱，经典下午茶。', 0, 0, 45],

    // 周边好物
    [catIds['周边好物'], '熊掌咖啡挂耳包', 'Bear Paw Drip Bag', 68, 88, 'https://picsum.photos/seed/goods1/400/400', '10包装，手冲级别咖啡豆，独立便携。', 1, 0, 156],
    [catIds['周边好物'], '熊掌马克杯', 'Bear Paw Mug 350ml', 88, 108, 'https://picsum.photos/seed/goods2/400/400', '陶瓷釉下彩，耐高温微波炉可用。', 0, 1, 78],
    [catIds['周边好物'], '咖啡豆 250g', 'Single Origin Beans', 78, 98, 'https://picsum.photos/seed/goods3/400/400', '哥伦比亚/耶加雪菲/曼特宁三款可选。', 0, 0, 134],
  ];

  for (const p of products) {
    insertProd.run(...p);
  }

  // 管理员
  const insertAdmin = db.prepare('INSERT INTO admins (phone, password, name, role) VALUES (?, ?, ?, ?)');
  insertAdmin.run('13800138000', 'coffee123', '店长小明', 'admin');

  // 店员
  const insertStaff = db.prepare('INSERT INTO staff (name, phone, password, role) VALUES (?, ?, ?, ?)');
  insertStaff.run('咖啡小妹', '13900139000', 'staff123', 'staff');
  insertStaff.run('咖啡小哥', '13700137000', 'staff456', 'staff');

  console.log('Seed done!');
}

module.exports = db;
