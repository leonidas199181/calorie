// pages/avatar/avatar.js
const app = getApp();
const aiService = require('../../utils/ai-service.js');


Page({
    data: {
        avatarUrl: '',
        isGenerating: false,
        selectedPreset: '',
        // 预设男性头像
        maleAvatars: [
            { id: 'male_1', url: '/images/avatars/male_1.jpg' },
            { id: 'male_2', url: '/images/avatars/male_2.jpg' },
            { id: 'male_3', url: '/images/avatars/male_3.jpg' },
            { id: 'male_4', url: '/images/avatars/male_4.jpg' },
            { id: 'male_5', url: '/images/avatars/male_5.jpg' }
        ],
        // 预设女性头像
        femaleAvatars: [
            { id: 'female_1', url: '/images/avatars/female_1.jpg' },
            { id: 'female_2', url: '/images/avatars/female_2.jpg' },
            { id: 'female_3', url: '/images/avatars/female_3.jpg' },
            { id: 'female_4', url: '/images/avatars/female_4.jpg' },
            { id: 'female_5', url: '/images/avatars/female_5.jpg' }
        ],
        stateList: [
            { state: 'normal', emoji: '😊', name: '正常', desc: '<50%', bg: 'linear-gradient(135deg, #FFE5E5, #FFF0F0)' },
            { state: 'happy', emoji: '😋', name: '开心', desc: '50-80%', bg: 'linear-gradient(135deg, #FEF9E7, #FCF3CF)' },
            { state: 'satisfied', emoji: '😌', name: '满足', desc: '80-100%', bg: 'linear-gradient(135deg, #D5F5E3, #ABEBC6)' },
            { state: 'overeating', emoji: '😅', name: '超标', desc: '100-120%', bg: 'linear-gradient(135deg, #FADBD8, #F5B7B1)' },
            { state: 'stuffed', emoji: '🤢', name: '撑爆', desc: '>120%', bg: 'linear-gradient(135deg, #F5B7B1, #EC7063)' }
        ]
    },

    onLoad() {
        this.loadAvatar();
    },

    /**
     * 加载已保存的形象
     */
    loadAvatar() {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo && userInfo.avatarUrl) {
            this.setData({ avatarUrl: userInfo.avatarUrl });
        }
    },

    /**
     * 从相册选择
     */
    chooseFromAlbum() {
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sourceType: ['album'],
            success: (res) => {
                const tempFilePath = res.tempFiles[0].tempFilePath;
                this.generateAvatar(tempFilePath);
            }
        });
    },

    /**
     * 拍摄照片
     */
    takePhoto() {
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sourceType: ['camera'],
            camera: 'front',
            success: (res) => {
                const tempFilePath = res.tempFiles[0].tempFilePath;
                this.generateAvatar(tempFilePath);
            }
        });
    },

    /**
     * 生成卡通形象
     */
    async generateAvatar(imagePath) {
        this.setData({ isGenerating: true });

        try {
            const result = await aiService.generateAvatar(imagePath);

            if (result.success && result.avatarUrl) {
                // 保存到用户信息
                const userInfo = wx.getStorageSync('userInfo') || {};
                userInfo.avatarUrl = result.avatarUrl;
                wx.setStorageSync('userInfo', userInfo);
                app.globalData.userInfo = userInfo;

                this.setData({ avatarUrl: result.avatarUrl });

                wx.showToast({
                    title: '生成成功',
                    icon: 'success'
                });
            } else {
                wx.showToast({
                    title: result.message || '生成失败',
                    icon: 'none'
                });
            }
        } catch (error) {
            console.error('生成失败:', error);
            wx.showToast({
                title: '生成失败，请重试',
                icon: 'none'
            });
        } finally {
            this.setData({ isGenerating: false });
        }
    },

    /**
     * 清除卡通形象
     */
    clearAvatar() {
        wx.showModal({
            title: '确认清除',
            content: '确定要清除当前卡通形象吗？',
            success: (res) => {
                if (res.confirm) {
                    // 清除用户信息中的头像
                    const userInfo = wx.getStorageSync('userInfo') || {};
                    userInfo.avatarUrl = '';
                    wx.setStorageSync('userInfo', userInfo);
                    app.globalData.userInfo = userInfo;

                    this.setData({ avatarUrl: '', selectedPreset: '' });

                    wx.showToast({
                        title: '已清除',
                        icon: 'success'
                    });
                }
            }
        });
    },

    /**
     * 选择预设头像
     */
    selectPreset(e) {
        const { id, url } = e.currentTarget.dataset;
        this.setData({
            selectedPreset: id,
            tempPresetUrl: url
        });
    },

    /**
     * 确认使用预设头像
     */
    confirmPreset() {
        const url = this.data.tempPresetUrl;
        if (!url) return;

        // 保存到用户信息
        const userInfo = wx.getStorageSync('userInfo') || {};
        userInfo.avatarUrl = url;
        wx.setStorageSync('userInfo', userInfo);
        app.globalData.userInfo = userInfo;

        this.setData({
            avatarUrl: url,
            selectedPreset: ''
        });

        wx.showToast({
            title: '设置成功',
            icon: 'success'
        });
    }
});
