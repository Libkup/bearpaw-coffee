const express = require('express');
const router = express.Router();
const db = require('../db/init');

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const todayOrders = db.prepare("SELECT count(*) as c, sum(total_price) as s FROM orders WHERE date(created_at) = date('now') AND status != 'cancelled'").get();
    const totalOrders = db.prepare("SELECT count(*) as c FROM orders WHERE status != 'cancelled'").get();
    const totalRevenue = db.prepare("SELECT sum(total_price) as s FROM orders WHERE payment_status = 'paid'").get();
    const totalProducts = db.prepare('SELECT count(*) as c FROM products WHERE status = 1').get();
    const pendingOrders = db.prepare("SELECT count(*) as c FROM orders WHERE status = 'pending'").get();
    const paidToday = db.prepare("SELECT sum(total_price) as s FROM orders WHERE payment_status = 'paid' AND date(payment_time) = date('now')").get();

    // 近7天每日订单趋势
    const weekTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayData = db.prepare("SELECT count(*) as c, sum(total_price) as s FROM orders WHERE date(created_at) = ? AND status != 'cancelled'").get(dateStr);
      weekTrend.push({ date: dateStr, count: dayData.c || 0, revenue: dayData.s || 0 });
    }

    // 近7天新品/热销
    const hotProducts = db.prepare('SELECT id, name, sales_count FROM products WHERE status = 1 ORDER BY sales_count DESC LIMIT 5').all();

    // 最新5个待处理订单
    const recentOrders = db.prepare("SELECT id, order_no, user_name, user_phone, total_price, status, created_at FROM orders WHERE status IN ('pending','confirmed') ORDER BY created_at DESC LIMIT 5").all();

    res.json({
      code: 0,
      data: {
        todayOrders: todayOrders.c || 0,
        todayRevenue: paidToday.s || 0,
        totalOrders: totalOrders.c || 0,
        totalRevenue: totalRevenue.s || 0,
        totalProducts: totalProducts.c || 0,
        pendingOrders: pendingOrders.c || 0,
        weekTrend,
        hotProducts,
        recentOrders
      }
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/admin/staff
router.get('/staff', (req, res) => {
  try {
    const staff = db.prepare('SELECT id, name, phone, role, status, created_at FROM staff').all();
    res.json({ code: 0, data: staff });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
