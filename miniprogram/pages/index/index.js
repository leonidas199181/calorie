// pages/index/index.js
const app = getApp();

Page({
    data: {
        // 卡通形象状态
        avatarState: 'normal',
        customAvatarUrl: '',
        isEating: false,

        // 热量数据
        totalCalorie: 0,
        calorieMin: 1500,
        calorieMax: 2000,

        // 今日记录
        records: []
    },

    onLoad() {
        this.checkUserProfile();
    },

    onShow() {
        this.loadData();
    },

    /**
     * 检查用户是否已填写档案
     */
    checkUserProfile() {
        const userInfo = wx.getStorageSync('userInfo');
        if (!userInfo) {
            wx.redirectTo({
                url: '/pages/onboarding/onboarding'
            });
        }
    },

    /**
     * 加载数据
     */
    loadData() {
        app.loadTodayRecords();

        const summary = app.globalData.dailySummary;
        const records = app.globalData.todayRecords;
        const userInfo = app.globalData.userInfo;

        if (summary && userInfo) {
            this.setData({
                totalCalorie: summary.totalCalorie,
                calorieMin: summary.calorieMin,
                calorieMax: summary.calorieMax,
                avatarState: summary.avatarState,
                customAvatarUrl: userInfo.avatarUrl || '',
                records: records
            });
        } else if (userInfo) {
            this.setData({
                calorieMin: userInfo.calorieMin || 1500,
                calorieMax: userInfo.calorieMax || 2000,
                customAvatarUrl: userInfo.avatarUrl || '',
                totalCalorie: 0,
                records: []
            });
        }
    },

    /**
     * 播放吃东西动画
     */
    playEatingAnimation() {
        this.setData({ isEating: true });

        // 获取组件实例也播放动画
        const avatarComp = this.selectComponent('#avatarDisplay');
        if (avatarComp) {
            avatarComp.playEatingAnimation();
        }

        setTimeout(() => {
            this.setData({ isEating: false });
        }, 600);
    },

    /**
     * 删除记录
     */
    deleteRecord(e) {
        const recordId = e.detail.foodId;

        wx.showModal({
            title: '确认删除',
            content: '确定要删除这条记录吗？',
            success: (res) => {
                if (res.confirm) {
                    const today = app.getDateString();
                    let records = wx.getStorageSync(`records_${today}`) || [];
                    records = records.filter(r => r.id !== recordId);
                    wx.setStorageSync(`records_${today}`, records);

                    app.globalData.todayRecords = records;
                    app.updateDailySummary();

                    this.loadData();

                    wx.showToast({
                        title: '已删除',
                        icon: 'success'
                    });
                }
            }
        });
    },

    /**
     * 跳转到记录页
     */
    goToRecord() {
        wx.switchTab({
            url: '/pages/record/record'
        });
    }
});
