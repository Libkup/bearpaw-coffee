const { api, STORAGE_KEY } = require('../../utils/api.js');

Page({
  data: { phone: '', password: '', loading: false },
  onFieldChange(e) { this.setData({ [e.currentTarget.dataset.field]: e.detail.value }); },
  async login() {
    const { phone, password } = this.data;
    if (!phone || !password) return wx.showToast({ title: '请输入账号密码', icon: 'none' });
    this.setData({ loading: true });
    try {
      const res = await api.adminLogin(phone, password);
      wx.setStorageSync(STORAGE_KEY.ADMIN_TOKEN, res.token);
      wx.setStorageSync(STORAGE_KEY.ADMIN_INFO, res.admin);
      wx.redirectTo({ url: '/pages/dashboard/dashboard' });
    } catch {
      this.setData({ loading: false });
    }
  },
});
