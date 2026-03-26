const { api, cartApi } = require('../../utils/api.js');

Page({
  data: {
    categories: [],
    hotProducts: [],
    newProducts: [],
    bannerList: [
      { id: 1, image: 'https://picsum.photos/seed/banner1/750/400', title: '秋日特调' },
      { id: 2, image: 'https://picsum.photos/seed/banner2/750/400', title: '新品上市' },
      { id: 3, image: 'https://picsum.photos/seed/banner3/750/400', title: '会员专享' },
    ],
    currentBanner: 0,
    loading: true,
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 刷新购物车数量
    const cart = cartApi.get();
    const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
    if (cartCount > 0) {
      wx.setTabBarBadge({ index: 2, text: String(cartCount) });
    } else {
      wx.removeTabBarBadge({ index: 2 });
    }
  },

  async loadData() {
    this.setData({ loading: true });
    try {
      const [categories, hotProducts, newProducts] = await Promise.all([
        api.getCategories(),
        api.getProducts({ is_hot: 1, pageSize: 6 }),
        api.getProducts({ is_new: 1, pageSize: 4 }),
      ]);
      this.setData({ categories, hotProducts, newProducts, loading: false });
    } catch (e) {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onBannerChange(e) {
    this.setData({ currentBanner: e.detail.current });
  },

  goToMenu(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/menu/menu?categoryId=${id}` });
  },

  goToMenuAll() {
    wx.switchTab({ url: '/pages/menu/menu' });
  },

  goToDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` });
  },
});
