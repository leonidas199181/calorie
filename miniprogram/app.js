/**
 * 热量小精灵 - 小程序入口
 */
App({
  globalData: {
    userInfo: null,      // 用户档案信息
    todayRecords: [],    // 今日饮食记录
    dailySummary: null   // 今日统计
  },

  onLaunch() {
    console.log('小程序启动');
    
    // 检查是否首次进入（是否有用户档案）
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
    
    // 加载今日记录
    this.loadTodayRecords();
  },

  /**
   * 加载今日饮食记录
   */
  loadTodayRecords() {
    const today = this.getDateString();
    const records = wx.getStorageSync(`records_${today}`) || [];
    this.globalData.todayRecords = records;
    this.updateDailySummary();
  },

  /**
   * 更新每日统计
   */
  updateDailySummary() {
    const records = this.globalData.todayRecords;
    const userInfo = this.globalData.userInfo;
    
    const totalCalorie = records.reduce((sum, r) => sum + r.calorie, 0);
    const calorieMin = userInfo?.calorieMin || 1500;
    const calorieMax = userInfo?.calorieMax || 2000;
    const targetMid = (calorieMin + calorieMax) / 2;
    const percentage = Math.round((totalCalorie / targetMid) * 100);
    
    this.globalData.dailySummary = {
      totalCalorie,
      calorieMin,
      calorieMax,
      percentage,
      avatarState: this.getAvatarState(percentage)
    };
  },

  /**
   * 根据热量百分比获取卡通形象状态
   */
  getAvatarState(percentage) {
    if (percentage >= 130) return 'stuffed';      // 严重超标
    if (percentage >= 100) return 'overeating';   // 超标
    if (percentage >= 80) return 'satisfied';     // 满足
    if (percentage >= 50) return 'happy';         // 开心
    return 'normal';                              // 正常
  },

  /**
   * 获取今日日期字符串 YYYY-MM-DD
   */
  getDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
});
