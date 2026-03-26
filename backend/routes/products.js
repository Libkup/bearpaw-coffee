const express = require('express');
const router = express.Router();
const db = require('../db/init');

// GET /api/products (用户端)
router.get('/', (req, res) => {
  try {
    const { category_id, keyword, is_hot, is_new, status = 1 } = req.query;
    let sql = 'SELECT * FROM products WHERE status = ?';
    const params = [status];

    if (category_id) {
      sql += ' AND category_id = ?';
      params.push(category_id);
    }
    if (keyword) {
      sql += ' AND (name LIKE ? OR subtitle LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }
    if (is_hot === '1') {
      sql += ' AND is_hot = 1';
    }
    if (is_new === '1') {
      sql += ' AND is_new = 1';
    }

    sql += ' ORDER BY id DESC';
    const products = db.prepare(sql).all(...params);

    res.json({ code: 0, data: products });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) return res.status(404).json({ code: 404, message: '商品不存在' });
    res.json({ code: 0, data: product });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/products (管理端)
router.post('/', (req, res) => {
  const { category_id, name, subtitle, price, original_price, image, description, is_hot, is_new, status } = req.body;
  if (!name || !price) return res.status(400).json({ code: 400, message: '名称和价格不能为空' });
  try {
    const r = db.prepare(`
      INSERT INTO products (category_id, name, subtitle, price, original_price, image, description, is_hot, is_new, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(category_id || null, name, subtitle || '', price, original_price || 0, image || '', description || '', is_hot ? 1 : 0, is_new ? 1 : 0, status !== undefined ? status : 1);
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(r.lastInsertRowid);
    res.json({ code: 0, data: product });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// PUT /api/products/:id
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const fields = ['category_id', 'name', 'subtitle', 'price', 'original_price', 'image', 'description', 'specifications', 'is_hot', 'is_new', 'status'];
  const updates = [];
  const params = [];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(field === 'is_hot' || field === 'is_new' || field === 'status' ? (req.body[field] ? 1 : 0) : req.body[field]);
    }
  }
  if (updates.length === 0) return res.status(400).json({ code: 400, message: '没有更新字段' });
  params.push(id);
  try {
    db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ code: 0, data: product });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ code: 0, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
