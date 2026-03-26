const { getUserId } = require('./utils/api.js');

App({
  globalData: {
    userId: '',
  },
  onLaunch() {
    this.globalData.userId = getUserId();
  },
});
