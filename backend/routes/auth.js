const express = require('express');
const router = express.Router();
const db = require('../db/init');
const { generateToken } = require('../middleware/auth');

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ code: 400, message: '手机号和密码不能为空' });
  try {
    const admin = db.prepare('SELECT * FROM admins WHERE phone = ? AND password = ?').get(phone, password);
    if (!admin) return res.status(401).json({ code: 401, message: '手机号或密码错误' });
    const token = generateToken({ id: admin.id, phone: admin.phone, name: admin.name, role: admin.role });
    res.json({ code: 0, data: { token, admin: { id: admin.id, phone: admin.phone, name: admin.name, role: admin.role } } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/admin/profile
router.get('/profile', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ code: 401, message: '未登录' });
  const token = auth.slice(7);
  const jwt = require('jsonwebtoken');
  try {
    const decoded = jwt.verify(token, 'bearpaw_coffee_secret_2024');
    const admin = db.prepare('SELECT id, phone, name, role, created_at FROM admins WHERE id = ?').get(decoded.id);
    if (!admin) return res.status(401).json({ code: 401, message: '管理员不存在' });
    res.json({ code: 0, data: admin });
  } catch {
    res.status(401).json({ code: 401, message: 'token无效' });
  }
});

// POST /api/admin/change-password
router.post('/change-password', (req, res) => {
  const { phone, old_password, new_password } = req.body;
  if (!phone || !old_password || !new_password) return res.status(400).json({ code: 400, message: '参数不完整' });
  try {
    const admin = db.prepare('SELECT * FROM admins WHERE phone = ? AND password = ?').get(phone, old_password);
    if (!admin) return res.status(401).json({ code: 401, message: '原密码错误' });
    db.prepare('UPDATE admins SET password = ? WHERE id = ?').run(new_password, admin.id);
    res.json({ code: 0, message: '密码修改成功' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
