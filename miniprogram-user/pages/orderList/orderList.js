const { api, getUserId } = require('../../utils/api.js');

Page({
  data: { orders: [], loading: true, tabs: ['全部', '待支付', '进行中', '已完成'], currentTab: 0 },

  onLoad() { this.loadOrders(); },

  onShow() { this.loadOrders(); },

  async loadOrders() {
    this.setData({ loading: true });
    try {
      const userId = getUserId();
      const orders = await api.getOrders(userId, {});
      this.setData({ orders, loading: false });
    } catch {
      this.setData({ loading: false });
    }
  },

  switchTab(e) {
    this.setData({ currentTab: e.currentTarget.dataset.idx });
  },

  getStatusText(status) {
    const map = { pending: '待支付', confirmed: '已接单', preparing: '制作中', ready: '待取餐', delivering: '配送中', completed: '已完成', cancelled: '已取消', refunded: '已退款' };
    return map[status] || status;
  },

  goDetail(e) {
    const order = e.currentTarget.dataset.order;
    wx.navigateTo({ url: `/pages/orderDetail/orderDetail?id=${order.id}&order_no=${order.order_no}` });
  },
});
