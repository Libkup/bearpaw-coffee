const { api } = require('../../utils/api.js');
Page({
  data: { categories: [], loading: true, name: '' },
  onLoad() { this.load(); },
  async load() { this.setData({ loading: true }); try { const cats = await api.getCategories(); this.setData({ categories: cats, loading: false }); } catch { this.setData({ loading: false }); }},
  async addCategory() {
    const name = this.data.name.trim();
    if (!name) return wx.showToast({ title: '请输入名称', icon: 'none' });
    await api.createCategory({ name, sort_order: this.data.categories.length + 1 });
    this.setData({ name: '' });
    this.load();
  },
  onField(e) { this.setData({ name: e.detail.value }); },
  async deleteCat(e) {
    const cat = e.currentTarget.dataset.cat;
    wx.showModal({ title: '确认删除', content: `删除「${cat.name}」？`, success: async res => {
      if (res.confirm) { await api.deleteCategory(cat.id); this.load(); }
    }});
  },
});
