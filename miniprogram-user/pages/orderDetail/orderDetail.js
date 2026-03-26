const { api, getUserId } = require('../../utils/api.js');

Page({
  data: { order: null, loading: true, paying: false },

  onLoad(opt) {
    this.loadOrder(opt.id);
  },

  async loadOrder(id) {
    this.setData({ loading: true });
    try {
      const order = await api.getOrder(id);
      this.setData({ order, loading: false });
    } catch {
      this.setData({ loading: false });
    }
  },

  getStatusText(status) {
    const map = { pending: '待支付', confirmed: '已接单', preparing: '制作中', ready: '待取餐', completed: '已完成', cancelled: '已取消', refunded: '已退款' };
    return map[status] || status;
  },

  async payOrder() {
    const { order } = this.data;
    if (!order || order.payment_status === 'paid') return;
    this.setData({ paying: true });
    try {
      await api.payOrder(order.id);
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.loadOrder(order.id);
    } catch {
      this.setData({ paying: false });
      wx.showToast({ title: '支付失败', icon: 'none' });
    }
  },

  copyOrderNo() {
    wx.setClipboardData({ data: this.data.order.order_no });
    wx.showToast({ title: '已复制单号', icon: 'none' });
  },
});
