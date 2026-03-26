const { api, STORAGE_KEY } = require('./utils/api.js');

App({
  globalData: {},
  onLaunch() {
    const token = wx.getStorageSync(STORAGE_KEY.ADMIN_TOKEN);
    if (token) {
      this.globalData.isLoggedIn = true;
    }
  },
});
