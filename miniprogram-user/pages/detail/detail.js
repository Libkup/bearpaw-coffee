const { api, cartApi } = require('../../utils/api.js');

Page({
  data: { product: null, quantity: 1, loading: true },

  onLoad(opt) {
    this.loadProduct(opt.id);
  },

  async loadProduct(id) {
    this.setData({ loading: true });
    try {
      const product = await api.getProduct(id);
      this.setData({ product, loading: false });
    } catch {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onShow() {
    // 刷新购物车数量
    const count = cartApi.get().reduce((s, i) => s + i.quantity, 0);
    if (count > 0) wx.setTabBarBadge({ index: 2, text: String(count) });
    else wx.removeTabBarBadge({ index: 2 });
  },

  addQty() {
    this.setData({ quantity: this.data.quantity + 1 });
  },
  subQty() {
    if (this.data.quantity > 1) this.setData({ quantity: this.data.quantity - 1 });
  },

  addToCart() {
    const { product, quantity } = this.data;
    cartApi.add({ product_id: product.id, product_name: product.name, product_price: product.price, product_image: product.image, quantity });
    const count = cartApi.get().reduce((s, i) => s + i.quantity, 0);
    wx.setTabBarBadge({ index: 2, text: String(count) });
    wx.showToast({ title: '已加入购物车', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 1200);
  },

  goCart() {
    wx.switchTab({ url: '/pages/cart/cart' });
  },
});
