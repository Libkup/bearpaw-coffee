const { api } = require('../../utils/api.js');

Page({
  data: { id: null, form: { name: '', subtitle: '', price: '', original_price: '', image: '', description: '', is_hot: false, is_new: false, status: 1 }, loading: false, submitting: false },

  onLoad(opt) {
    if (opt.id) {
      this.setData({ id: parseInt(opt.id), loading: true });
      api.getProduct(opt.id).then(product => {
        this.setData({ form: { name: product.name, subtitle: product.subtitle || '', price: String(product.price), original_price: String(product.original_price || ''), image: product.image || '', description: product.description || '', is_hot: !!product.is_hot, is_new: !!product.is_new, status: product.status }, loading: false });
      }).catch(() => this.setData({ loading: false }));
    }
  },

  onField(e) {
    const f = this.data.form;
    const key = e.currentTarget.dataset.key;
    f[key] = e.detail.value;
    this.setData({ form: f });
  },

  onSwitch(e) {
    const f = this.data.form;
    f[e.currentTarget.dataset.key] = e.detail.value;
    this.setData({ form: f });
  },

  chooseImage() {
    wx.chooseMedia({ count: 1, type: 'image', success: res => {
      const f = this.data.form;
      f.image = res.tempFiles[0].tempFilePath;
      this.setData({ form: f });
    }});
  },

  async submit() {
    const f = this.data.form;
    if (!f.name || !f.price) return wx.showToast({ title: '名称和价格必填', icon: 'none' });
    this.setData({ submitting: true });
    try {
      const payload = { ...f, price: parseFloat(f.price), original_price: parseFloat(f.original_price) || 0 };
      if (this.data.id) {
        await api.updateProduct(this.data.id, payload);
      } else {
        await api.createProduct(payload);
      }
      wx.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1200);
    } catch { this.setData({ submitting: false }); }
  },
});
