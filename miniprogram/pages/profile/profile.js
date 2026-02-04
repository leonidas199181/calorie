// pages/profile/profile.js
const app = getApp();

Page({
    data: {
        avatarUrl: '',
        calorieMin: 1500,
        calorieMax: 2000,
        genderText: '未设置',
        age: 0,
        height: 0,
        weight: 0,
        activityText: '未设置',
        goalText: '未设置'
    },

    onShow() {
        this.loadUserInfo();
    },

    /**
     * 加载用户信息
     */
    loadUserInfo() {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
            this.setData({
                avatarUrl: userInfo.avatarUrl || '',
                calorieMin: userInfo.calorieMin || 1500,
                calorieMax: userInfo.calorieMax || 2000,
                genderText: userInfo.gender === 'male' ? '男' : '女',
                age: this.calculateAge(userInfo.birthday),
                height: userInfo.height,
                weight: userInfo.weight,
                activityText: this.getActivityText(userInfo.activityLevel),
                goalText: this.getGoalText(userInfo.goal)
            });
        }
    },

    /**
     * 计算年龄
     */
    calculateAge(birthday) {
        if (!birthday) return 0;
        const birth = new Date(birthday);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    },

    /**
     * 获取活动量文案
     */
    getActivityText(level) {
        const texts = {
            1.2: '久坐',
            1.375: '轻度活动',
            1.55: '中等活动',
            1.725: '高度活动',
            1.9: '极高活动'
        };
        return texts[level] || '未设置';
    },

    /**
     * 获取目标文案
     */
    getGoalText(goal) {
        const texts = {
            lose: '减脂',
            maintain: '维持',
            gain: '增肌'
        };
        return texts[goal] || '未设置';
    },

    /**
     * 编辑个人档案
     */
    editProfile() {
        wx.navigateTo({
            url: '/pages/onboarding/onboarding?mode=edit'
        });
    },

    /**
     * 我的形象
     */
    goToAvatar() {
        wx.navigateTo({
            url: '/pages/avatar/avatar'
        });
    },

    /**
     * 清除数据
     */
    clearData() {
        wx.showModal({
            title: '确认清除',
            content: '将清除所有饮食记录，是否继续？',
            success: (res) => {
                if (res.confirm) {
                    // 清除所有记录
                    const keys = wx.getStorageInfoSync().keys;
                    keys.forEach(key => {
                        if (key.startsWith('records_')) {
                            wx.removeStorageSync(key);
                        }
                    });

                    // 更新全局数据
                    app.globalData.todayRecords = [];
                    app.updateDailySummary();

                    wx.showToast({
                        title: '已清除',
                        icon: 'success'
                    });
                }
            }
        });
    },

    /**
     * 关于
     */
    showAbout() {
        wx.showModal({
            title: '热量小精灵',
            content: '版本 1.0.0\n一款有趣的热量管理小程序',
            showCancel: false
        });
    }
});
