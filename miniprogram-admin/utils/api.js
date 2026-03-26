/**
 * 管理端 API
 */
const BASE_URL = 'http://localhost:3000/api';
const STORAGE_KEY = {
  ADMIN_TOKEN: 'admin_token',
  ADMIN_INFO: 'admin_info',
};

function request({ url, data, method = 'GET', needAuth = false }) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync(STORAGE_KEY.ADMIN_TOKEN);
    const headers = { 'Content-Type': 'application/json' };
    if (needAuth && token) headers['Authorization'] = `Bearer ${token}`;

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
          wx.removeStorageSync(STORAGE_KEY.ADMIN_TOKEN);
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

const api = {
  // 管理员登录
  adminLogin: (phone, password) => request('/auth/admin/login', { phone, password }, 'POST'),

  // 统计数据
  adminStats: () => request('/admin/stats', {}, 'GET', true),

  // 商品
  getProducts: (params = {}) => {
    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
    return request('/products' + (qs ? '?' + qs : ''));
  },
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (data) => request('/products', data, 'POST', true),
  updateProduct: (id, data) => request(`/products/${id}`, data, 'PUT', true),
  deleteProduct: (id) => request(`/products/${id}`, {}, 'DELETE', true),

  // 分类
  getCategories: () => request('/categories'),
  createCategory: (data) => request('/categories', data, 'POST', true),
  updateCategory: (id, data) => request(`/categories/${id}`, data, 'PUT', true),
  deleteCategory: (id) => request(`/categories/${id}`, {}, 'DELETE', true),

  // 订单
  getAllOrders: (params = {}) => {
    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
    return request('/orders' + (qs ? '?' + qs : '')).then(d => d.list || []);
  },
  updateOrderStatus: (id, status) => request(`/orders/${id}/status`, { status }, 'PUT', true),
};

module.exports = { api, STORAGE_KEY, BASE_URL };
