const { cartApi } = require('../../utils/api.js');

Page({
  data: { cart: [], total: 0, selectedAll: true },

  onShow() {
    this.refreshCart();
  },

  refreshCart() {
    const cart = cartApi.get();
    const total = cart.reduce((s, i) => s + i.product_price * i.quantity, 0);
    this.setData({ cart, total });
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    if (count > 0) wx.setTabBarBadge({ index: 2, text: String(count) });
    else wx.removeTabBarBadge({ index: 2 });
  },

  add(item) {
    cartApi.update(item.product_id, item.quantity + 1);
    this.refreshCart();
  },

  sub(item) {
    if (item.quantity > 1) {
      cartApi.update(item.product_id, item.quantity - 1);
    } else {
      wx.showModal({
        title: '确认删除',
        content: `删除「${item.product_name}」？`,
        success: (res) => { if (res.confirm) { cartApi.remove(item.product_id); this.refreshCart(); } },
      });
      return;
    }
    this.refreshCart();
  },

  remove(item) {
    wx.showModal({
      title: '确认删除',
      content: `删除「${item.product_name}」？`,
      success: (res) => { if (res.confirm) { cartApi.remove(item.product_id); this.refreshCart(); } },
    });
  },

  clearCart() {
    wx.showModal({
      title: '清空购物车',
      content: '确定清空所有商品？',
      success: (res) => { if (res.confirm) { cartApi.clear(); this.refreshCart(); } },
    });
  },

  goOrder() {
    if (this.data.cart.length === 0) return;
    wx.navigateTo({ url: '/pages/order/order' });
  },
});
