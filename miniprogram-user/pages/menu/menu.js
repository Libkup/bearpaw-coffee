const { api, cartApi } = require('../../utils/api.js');

Page({
  data: {
    categories: [],
    currentCategory: 0,
    products: [],
    loading: true,
    cartCount: 0,
  },

  onLoad(opt) {
    this.loadData(opt.categoryId);
  },

  onShow() {
    const cart = cartApi.get();
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    this.setData({ cartCount: count });
    if (count > 0) {
      wx.setTabBarBadge({ index: 2, text: String(count) });
    } else {
      wx.removeTabBarBadge({ index: 2 });
    }
  },

  async loadData(categoryId) {
    this.setData({ loading: true });
    try {
      const [categories, products] = await Promise.all([
        api.getCategories(),
        categoryId ? api.getProducts({ category_id: categoryId }) : api.getProducts({}),
      ]);
      this.setData({
        categories,
        products,
        currentCategory: categoryId ? categories.findIndex(c => c.id == categoryId) : 0,
        loading: false,
      });
    } catch {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  switchCategory(e) {
    const idx = e.currentTarget.dataset.idx;
    const catId = this.data.categories[idx]?.id;
    this.setData({ loading: true });
    api.getProducts(catId ? { category_id: catId } : {}).then(products => {
      this.setData({ products, currentCategory: idx, loading: false });
    }).catch(() => this.setData({ loading: false }));
  },

  addToCart(e) {
    const product = e.currentTarget.dataset.product;
    cartApi.add({ product_id: product.id, product_name: product.name, product_price: product.price, product_image: product.image, quantity: 1 });
    const count = cartApi.get().reduce((s, i) => s + i.quantity, 0);
    this.setData({ cartCount: count });
    wx.setTabBarBadge({ index: 2, text: String(count) });
    wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1200 });
  },

  goToDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` });
  },
});
