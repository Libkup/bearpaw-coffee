const express = require('express');
const router = express.Router();
const db = require('../db/init');

// GET /api/categories
router.get('/', (req, res) => {
  try {
    const cats = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
    res.json({ code: 0, data: cats });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/categories
router.post('/', (req, res) => {
  const { name, sort_order = 0 } = req.body;
  if (!name) return res.status(400).json({ code: 400, message: '名称不能为空' });
  try {
    const r = db.prepare('INSERT INTO categories (name, sort_order) VALUES (?, ?)').run(name, sort_order);
    const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(r.lastInsertRowid);
    res.json({ code: 0, data: cat });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// PUT /api/categories/:id
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, sort_order } = req.body;
  try {
    if (name !== undefined) db.prepare('UPDATE categories SET name = ? WHERE id = ?').run(name, id);
    if (sort_order !== undefined) db.prepare('UPDATE categories SET sort_order = ? WHERE id = ?').run(sort_order, id);
    const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json({ code: 0, data: cat });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// DELETE /api/categories/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  try {
    const count = db.prepare('SELECT count(*) as c FROM products WHERE category_id = ?').get(id).c;
    if (count > 0) {
      return res.status(400).json({ code: 400, message: `该分类下有 ${count} 个商品，请先删除商品` });
    }
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ code: 0, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
