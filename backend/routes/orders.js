const express = require('express');
const router = express.Router();
const db = require('../db/init');
const { v4: uuidv4 } = require('uuid');

function genOrderNo() {
  return 'BP' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// GET /api/orders (用户端: 我的订单 / 管理端: 全部订单)
router.get('/', (req, res) => {
  try {
    const { user_id, status, page = 1, pageSize = 20 } = req.query;
    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (user_id) {
      sql += ' AND user_id = ?';
      params.push(user_id);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';
    const offset = (page - 1) * pageSize;
    sql += ` LIMIT ${parseInt(pageSize)} OFFSET ${offset}`;

    const orders = db.prepare(sql).all(...params);
    const total = db.prepare('SELECT count(*) as c FROM orders WHERE 1=1' + (user_id ? ' AND user_id = ?' : '') + (status ? ' AND status = ?' : '')).get(...(user_id ? [user_id] : []).concat(status ? [status] : [])).c;

    res.json({ code: 0, data: { list: orders, total } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
    res.json({ code: 0, data: { ...order, items } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/orders/by-no/:order_no
router.get('/by-no/:order_no', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(req.params.order_no);
    if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    res.json({ code: 0, data: { ...order, items } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/orders (创建订单)
router.post('/', (req, res) => {
  const { user_id, user_name, user_phone, address, remark, items, total_price } = req.body;
  if (!user_id || !items || items.length === 0 || !total_price) {
    return res.status(400).json({ code: 400, message: '参数不完整' });
  }
  try {
    const order_no = genOrderNo();
    const r = db.prepare(`
      INSERT INTO orders (order_no, user_id, user_name, user_phone, address, remark, total_price, status, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')
    `).run(order_no, user_id, user_name || '', user_phone || '', address || '', remark || '', total_price);
    const order_id = r.lastInsertRowid;

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, specs)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const item of items) {
      insertItem.run(order_id, item.product_id, item.product_name, item.product_price, item.quantity, item.specs || '');
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(order_id);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order_id);
    res.json({ code: 0, data: { ...order, items: orderItems } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// PUT /api/orders/:id/status (管理端更新状态)
router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'completed', 'cancelled', 'refunded'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ code: 400, message: '无效状态' });
  }
  try {
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    res.json({ code: 0, data: order });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/orders/:id/pay (模拟支付)
router.post('/:id/pay', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
    if (order.payment_status === 'paid') return res.status(400).json({ code: 400, message: '已支付' });
    if (order.status === 'cancelled') return res.status(400).json({ code: 400, message: '订单已取消' });

    db.prepare("UPDATE orders SET payment_status = 'paid', status = 'confirmed', payment_time = datetime('now') WHERE id = ?").run(req.params.id);

    // 更新销量
    const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(req.params.id);
    const updateSales = db.prepare('UPDATE products SET sales_count = sales_count + ? WHERE id = ?');
    for (const item of items) {
      updateSales.run(item.quantity, item.product_id);
    }

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    res.json({ code: 0, data: updated, message: '支付成功' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
