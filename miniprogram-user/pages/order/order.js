const { api, cartApi, getUserId } = require('../../utils/api.js');

Page({
  data: { cart: [], total: 0, userName: '', userPhone: '', address: '', remark: '', submitting: false },

  onLoad() {
    const cart = cartApi.get();
    const total = cart.reduce((s, i) => s + i.product_price * i.quantity, 0);
    this.setData({ cart, total });
  },

  onFieldChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  async submit() {
    const { cart, userName, userPhone, total, remark } = this.data;
    if (!userName.trim()) return wx.showToast({ title: '请填写姓名', icon: 'none' });
    if (!userPhone.trim() || !/^1\d{10}$/.test(userPhone)) return wx.showToast({ title: '请填写正确手机号', icon: 'none' });

    this.setData({ submitting: true });
    try {
      const userId = getUserId();
      const res = await api.createOrder({
        user_id: userId, user_name: userName, user_phone: userPhone,
        address: '到店自取', remark, items: cart.map(c => ({
          product_id: c.product_id, product_name: c.product_name,
          product_price: c.product_price, quantity: c.quantity,
        })), total_price: total,
      });
      cartApi.clear();
      wx.redirectTo({ url: `/pages/orderDetail/orderDetail?id=${res.id}&order_no=${res.order_no}` });
    } catch {
      this.setData({ submitting: false });
      wx.showToast({ title: '下单失败', icon: 'none' });
    }
  },
});
