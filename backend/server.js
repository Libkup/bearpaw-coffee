const express = require('express');
const cors = require('cors');
const path = require('path');

// 初始化数据库
require('./db/init');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 路由
const categoriesRouter = require('./routes/categories');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/auth');
const statsRouter = require('./routes/stats');
const adminAuth = require('./middleware/auth').adminAuth;

// API 路由
app.use('/api/categories', productsRouter); // products 也用 categories 的基础路径，不过这里分开
app.use('/api/categories', categoriesRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth/admin', authRouter);
app.use('/api/admin', adminAuth, statsRouter);

// 店员相关路由
const staffRouter = express.Router();
const db = require('./db/init');

staffRouter.post('/login', (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ code: 400, message: '参数不完整' });
  try {
    const staff = db.prepare('SELECT * FROM staff WHERE phone = ? AND password = ? AND status = 1').get(phone, password);
    if (!staff) return res.status(401).json({ code: 401, message: '账号或密码错误' });
    const { generateToken } = require('./middleware/auth');
    const token = generateToken({ id: staff.id, phone: staff.phone, name: staff.name, role: staff.role });
    res.json({ code: 0, data: { token, staff: { id: staff.id, phone: staff.phone, name: staff.name, role: staff.role } } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

app.use('/api/staff', staffRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'OK', time: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

app.listen(PORT, () => {
  console.log(`\n🐻 熊掌咖啡 API 服务已启动`);
  console.log(`📡 端口: http://localhost:${PORT}`);
  console.log(`🌐 API地址: http://localhost:${PORT}/api`);
  console.log(`📊 健康检查: http://localhost:${PORT}/api/health\n`);
});
