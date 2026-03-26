const { api } = require('../../utils/api.js');
Page({
  data: { orders: [], loading: true, status: '' },
  onLoad() { this.load(); },
  async load() {
    this.setData({ loading: true });
    try {
      const res = await api.getAllOrders(this.data.status ? { status: this.data.status } : {});
      this.setData({ orders: res, loading: false });
    } catch { this.setData({ loading: false }); }
  },
  async updateStatus(e) {
    const { id, status } = e.currentTarget.dataset;
    await api.updateOrderStatus(id, status);
    this.load();
  },
  getStatusText(s) {
    const m = { pending:'待支付', confirmed:'已接单', preparing:'制作中', ready:'待取餐', delivering:'配送中', completed:'已完成', cancelled:'已取消' };
    return m[s] || s;
  },
});
