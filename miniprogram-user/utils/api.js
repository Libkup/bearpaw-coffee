/**
 * API 基础配置
 */
const BASE_URL = 'http://localhost:3000/api';

// 存储
const STORAGE_KEY = {
  USER_ID: 'user_id',
  USER_INFO: 'user_info',
  CART: 'cart',
  ADMIN_TOKEN: 'admin_token',
  ADMIN_INFO: 'admin_info',
  STAFF_TOKEN: 'staff_token',
  STAFF_INFO: 'staff_info',
};

// 通用请求
function request({ url, data, method = 'GET', header = {}, needAuth = false, isAdmin = false }) {
  return new Promise((resolve, reject) => {
    const tokenKey = isAdmin ? STORAGE_KEY.ADMIN_TOKEN : STORAGE_KEY.STAFF_TOKEN;
    const token = wx.getStorageSync(tokenKey);

    const headers = { 'Content-Type': 'application/json', ...header };
    if (needAuth && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    wx.request({
      url: BASE_URL + url,
      data,
      method,
      header: headers,
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 0) {
          resolve(res.data.data);
        } else if (res.statusCode === 401) {
          wx.showToast({ title: res.data.message || '请重新登录', icon: 'none' });
          reject(res.data);
        } else {
          wx.showToast({ title: res.data.message || '请求失败', icon: 'none' });
          reject(res.data);
        }
      },
      fail: (err) => {
        wx.showToast({ title: '网络异常', icon: 'none' });
        reject(err);
      },
    });
  });
}

// API 方法
const api = {
  // 分类
  getCategories: () => request('/categories'),
  // 商品
  getProducts: (params) => request('/products', params),
  getProduct: (id) => request(`/products/${id}`),
  // 订单
  createOrder: (data) => request('/orders', data, 'POST'),
  getOrders: (userId, params) => request('/orders?user_id=' + userId + '&' + wx.urlEncode(params || {})),
  getOrder: (id) => request(`/orders/${id}`),
  payOrder: (id) => request(`/orders/${id}/pay`, {}, 'POST'),
  // 管理端
  adminLogin: (phone, password) => request('/auth/admin/login', { phone, password }, 'POST'),
  adminStats: () => request('/admin/stats', {}, 'GET', {}, true),
  getAllOrders: (params) => request('/admin/orders', params, 'GET', {}, true),
  updateOrderStatus: (id, status) => request(`/admin/orders/${id}/status`, { status }, 'PUT', {}, true),
  // 店员端
  staffLogin: (phone, password) => request('/staff/login', { phone, password }, 'POST'),
};

// 用户 ID 管理（自动生成）
function getUserId() {
  let userId = wx.getStorageSync(STORAGE_KEY.USER_ID);
  if (!userId) {
    userId = 'U' + Date.now() + Math.random().toString(36).slice(2, 8);
    wx.setStorageSync(STORAGE_KEY.USER_ID, userId);
  }
  return userId;
}

// 购物车
const cartApi = {
  get: () => {
    return wx.getStorageSync(STORAGE_KEY.CART) || [];
  },
  save: (cart) => {
    wx.setStorageSync(STORAGE_KEY.CART, cart);
  },
  add: (item) => {
    const cart = cartApi.get();
    const idx = cart.findIndex((c) => c.product_id === item.product_id);
    if (idx >= 0) {
      cart[idx].quantity += item.quantity;
    } else {
      cart.push({ ...item });
    }
    cartApi.save(cart);
    return cart;
  },
  update: (productId, quantity) => {
    const cart = cartApi.get();
    const idx = cart.findIndex((c) => c.product_id === productId);
    if (idx >= 0) {
      if (quantity <= 0) {
        cart.splice(idx, 1);
      } else {
        cart[idx].quantity = quantity;
      }
    }
    cartApi.save(cart);
    return cart;
  },
  remove: (productId) => {
    const cart = cartApi.get().filter((c) => c.product_id !== productId);
    cartApi.save(cart);
    return cart;
  },
  clear: () => {
    cartApi.save([]);
  },
  total: () => {
    return cartApi.get().reduce((sum, item) => sum + item.product_price * item.quantity, 0);
  },
};

module.exports = { api, cartApi, getUserId, STORAGE_KEY, BASE_URL };
