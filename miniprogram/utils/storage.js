/**
 * 本地存储工具
 */
const storage = {
    /**
     * 获取用户信息
     */
    getUserInfo() {
        return wx.getStorageSync('userInfo') || null;
    },

    /**
     * 保存用户信息
     */
    setUserInfo(userInfo) {
        wx.setStorageSync('userInfo', userInfo);
    },

    /**
     * 获取今日记录
     */
    getTodayRecords() {
        const today = this.getDateString();
        return wx.getStorageSync(`records_${today}`) || [];
    },

    /**
     * 保存今日记录
     */
    setTodayRecords(records) {
        const today = this.getDateString();
        wx.setStorageSync(`records_${today}`, records);
    },

    /**
     * 添加一条记录
     */
    addRecord(record) {
        const records = this.getTodayRecords();
        records.push({
            ...record,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
        });
        this.setTodayRecords(records);
        return records;
    },

    /**
     * 删除一条记录
     */
    removeRecord(recordId) {
        let records = this.getTodayRecords();
        records = records.filter(r => r.id !== recordId);
        this.setTodayRecords(records);
        return records;
    },

    /**
     * 获取日期字符串 YYYY-MM-DD
     */
    getDateString(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    /**
     * 清除所有记录
     */
    clearAllRecords() {
        const keys = wx.getStorageInfoSync().keys;
        keys.forEach(key => {
            if (key.startsWith('records_')) {
                wx.removeStorageSync(key);
            }
        });
    }
};

module.exports = storage;
