# 🐻 熊掌咖啡小程序

微信小程序咖啡点单系统，包含用户端和管理端。

## 项目结构

```
bearpaw-coffee/
├── backend/                  # 后端 API（Node.js + Express + SQLite）
├── miniprogram-user/        # 用户端小程序
└── miniprogram-admin/      # 管理端小程序
```

## 功能概览

### 用户端
- 首页 Banner + 分类导航 + 热销推荐
- 商品菜单（分类筛选）
- 商品详情
- 购物车
- 下单取餐
- 订单列表 + 订单详情 + 模拟支付

### 管理端
- 店长/店员登录
- 仪表盘（今日营收/订单/待处理）
- 商品管理（增删改查、上下架）
- 分类管理
- 订单管理（接单→制作→待取→完成）

## 快速启动

### 后端
```bash
cd backend
npm install
node server.js
# 服务启动于 http://localhost:3000
```

### 用户端
1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入 `miniprogram-user` 目录
3. AppID 填写你的小程序 AppID
4. 编译运行

### 管理端
1. 导入 `miniprogram-admin` 目录
2. 填写同一套后端地址
3. 演示账号：`13800138000` / `coffee123`

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | 微信小程序原生开发 |
| 后端 | Express.js + better-sqlite3 |
| 认证 | JWT |
| 数据库 | SQLite（文件数据库，开箱即用） |

## 商品数据

预置 22 个商品，覆盖：
- 经典咖啡（6款）
- 特调饮品（5款）
- 茶饮系列（4款）
- 甜点小食（4款）
- 周边好物（3款）

## API 文档

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/categories` | GET | 获取分类列表 |
| `/api/products` | GET | 获取商品列表 |
| `/api/products/:id` | GET | 获取商品详情 |
| `/api/orders` | POST | 创建订单 |
| `/api/orders/:id/pay` | POST | 模拟支付 |
| `/api/auth/admin/login` | POST | 管理员登录 |
| `/api/admin/stats` | GET | 仪表盘数据 |

## 注意事项

- 后端需在手机和小程序开发者工具中可访问的网络环境下运行
- 用户端和管理端使用不同的 AppID
- 支付为模拟支付，实际生产请接入微信支付
