const { api } = require('../../utils/api.js');

Page({
  data: { products: [], loading: true },
  onLoad() { this.loadProducts(); },
  async loadProducts() {
    this.setData({ loading: true });
    try {
      const products = await api.getProducts({});
      this.setData({ products, loading: false });
    } catch { this.setData({ loading: false }); }
  },
  addProduct() { wx.navigateTo({ url: '/pages/productEdit/productEdit' }); },
  editProduct(e) { wx.navigateTo({ url: `/pages/productEdit/productEdit?id=${e.currentTarget.dataset.id}` }); },
  async toggleStatus(e) {
    const product = e.currentTarget.dataset.product;
    const newStatus = product.status === 1 ? 0 : 1;
    await api.updateProduct(product.id, { status: newStatus });
    this.loadProducts();
  },
  async deleteProduct(e) {
    const product = e.currentTarget.dataset.product;
    wx.showModal({ title: '确认删除', content: `删除「${product.name}」？`, success: async (res) => {
      if (res.confirm) { await api.deleteProduct(product.id); this.loadProducts(); }
    }});
  },
});
