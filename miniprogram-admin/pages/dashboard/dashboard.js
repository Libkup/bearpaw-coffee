const { api } = require('../../utils/api.js');

Page({
  data: { stats: null, loading: true },
  onLoad() { this.loadStats(); },
  onShow() { if (wx.getStorageSync('admin_token')) this.loadStats(); },
  async loadStats() {
    this.setData({ loading: true });
    try {
      const stats = await api.adminStats();
      this.setData({ stats, loading: false });
    } catch { this.setData({ loading: false }); }
  },
  formatPrice(p) { return p != null ? p.toFixed(2) : '0.00'; },
  formatDate(d) { return d ? d.slice(5, 10) : ''; },
  goProducts() { wx.navigateTo({ url: '/pages/products/products' }); },
  goOrders() { wx.navigateTo({ url: '/pages/orders/orders' }); },
});
