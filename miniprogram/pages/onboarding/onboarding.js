// pages/onboarding/onboarding.js
const app = getApp();
const calorieUtil = require('../../utils/calorie.js');
const aiService = require('../../utils/ai-service.js');

Page({
    data: {
        step: 1,
        mode: 'create', // create 或 edit

        // 步骤1数据
        gender: '',
        birthday: '',

        // 步骤2数据
        height: '',
        weight: '',

        // 步骤3数据
        activityLevel: null,
        goal: '',

        // 计算结果
        bmr: 0,
        tdee: 0,
        calorieMin: 0,
        calorieMax: 0,

        // 是否可以下一步
        canNext: false,

        // 步骤5: 头像数据
        selectedAvatarUrl: '',
        selectedPresetId: '',
        isGeneratingAvatar: false,
        maleAvatars: [
            { id: 'male_1', url: '/images/avatars/male_1.jpg' },
            { id: 'male_2', url: '/images/avatars/male_2.jpg' },
            { id: 'male_3', url: '/images/avatars/male_3.jpg' },
            { id: 'male_4', url: '/images/avatars/male_4.jpg' },
            { id: 'male_5', url: '/images/avatars/male_5.jpg' }
        ],
        femaleAvatars: [
            { id: 'female_1', url: '/images/avatars/female_1.jpg' },
            { id: 'female_2', url: '/images/avatars/female_2.jpg' },
            { id: 'female_3', url: '/images/avatars/female_3.jpg' },
            { id: 'female_4', url: '/images/avatars/female_4.jpg' },
            { id: 'female_5', url: '/images/avatars/female_5.jpg' }
        ],

        // 活动量选项
        activityOptions: [
            { value: 1.2, title: '久坐', desc: '几乎不运动，办公室工作' },
            { value: 1.375, title: '轻度活动', desc: '每周1-3次轻度运动' },
            { value: 1.55, title: '中等活动', desc: '每周3-5次中等强度运动' },
            { value: 1.725, title: '高度活动', desc: '每周6-7次高强度运动' },
            { value: 1.9, title: '极高活动', desc: '专业运动员/重体力工作' }
        ]
    },

    onLoad(options) {
        if (options.mode === 'edit') {
            this.setData({ mode: 'edit' });
            this.loadExistingData();
        }
    },

    /**
     * 加载已有数据（编辑模式）
     */
    loadExistingData() {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
            this.setData({
                gender: userInfo.gender || '',
                birthday: userInfo.birthday || '',
                height: userInfo.height ? String(userInfo.height) : '',
                weight: userInfo.weight ? String(userInfo.weight) : '',
                activityLevel: userInfo.activityLevel || null,
                goal: userInfo.goal || ''
            });
            this.checkCanNext();
        }
    },

    /**
     * 选择性别
     */
    selectGender(e) {
        this.setData({ gender: e.currentTarget.dataset.gender });
        this.checkCanNext();
    },

    /**
     * 选择生日
     */
    onBirthdayChange(e) {
        this.setData({ birthday: e.detail.value });
        this.checkCanNext();
    },

    /**
     * 输入身高
     */
    onHeightInput(e) {
        this.setData({ height: e.detail.value });
        this.checkCanNext();
    },

    /**
     * 输入体重
     */
    onWeightInput(e) {
        this.setData({ weight: e.detail.value });
        this.checkCanNext();
    },

    /**
     * 选择活动量
     */
    selectActivity(e) {
        this.setData({ activityLevel: e.currentTarget.dataset.value });
        this.checkCanNext();
    },

    /**
     * 选择目标
     */
    selectGoal(e) {
        this.setData({ goal: e.currentTarget.dataset.goal });
        this.checkCanNext();
    },

    /**
     * 检查是否可以下一步
     */
    checkCanNext() {
        const { step, gender, birthday, height, weight, activityLevel, goal } = this.data;
        let canNext = false;

        switch (step) {
            case 1:
                canNext = gender && birthday;
                break;
            case 2:
                canNext = height && weight && parseFloat(height) > 0 && parseFloat(weight) > 0;
                break;
            case 3:
                canNext = activityLevel && goal;
                break;
        }

        this.setData({ canNext });
    },

    /**
     * 下一步
     */
    nextStep() {
        if (!this.data.canNext) return;
        this.setData({
            step: this.data.step + 1,
            canNext: false
        });
        this.checkCanNext();
    },

    /**
     * 上一步
     */
    prevStep() {
        this.setData({
            step: this.data.step - 1
        });
        this.checkCanNext();
    },

    /**
     * 计算并展示结果
     */
    calculateAndShow() {
        if (!this.data.canNext) return;

        const { gender, birthday, height, weight, activityLevel, goal } = this.data;

        const userInfo = {
            gender,
            birthday,
            height: parseFloat(height),
            weight: parseFloat(weight),
            activityLevel,
            goal
        };

        // 计算热量目标
        const result = calorieUtil.calculateTarget(userInfo);

        this.setData({
            step: 4,
            bmr: result.bmr,
            tdee: result.tdee,
            calorieMin: result.calorieMin,
            calorieMax: result.calorieMax
        });
    },

    /**
     * 进入头像设置步骤
     */
    goToAvatarStep() {
        this.setData({ step: 5 });
    },

    /**
     * 选择照片生成头像
     */
    choosePhotoForAvatar() {
        wx.showActionSheet({
            itemList: ['拍摄照片', '从相册选择'],
            success: (res) => {
                const sourceType = res.tapIndex === 0 ? 'camera' : 'album';
                wx.chooseMedia({
                    count: 1,
                    mediaType: ['image'],
                    sourceType: [sourceType],
                    camera: 'front',
                    success: (mediaRes) => {
                        const tempFilePath = mediaRes.tempFiles[0].tempFilePath;
                        this.generateAvatarFromPhoto(tempFilePath);
                    }
                });
            }
        });
    },

    /**
     * 生成头像
     */
    async generateAvatarFromPhoto(imagePath) {
        this.setData({ isGeneratingAvatar: true });

        try {
            const result = await aiService.generateAvatar(imagePath);

            if (result.success && result.avatarUrl) {
                this.setData({
                    selectedAvatarUrl: result.avatarUrl,
                    selectedPresetId: ''
                });
                wx.showToast({ title: '生成成功', icon: 'success' });
            } else {
                wx.showToast({ title: result.message || '生成失败', icon: 'none' });
            }
        } catch (error) {
            console.error('生成失败:', error);
            wx.showToast({ title: '生成失败，请重试', icon: 'none' });
        } finally {
            this.setData({ isGeneratingAvatar: false });
        }
    },

    /**
     * 选择预设头像
     */
    selectPresetAvatar(e) {
        const { id, url } = e.currentTarget.dataset;
        this.setData({
            selectedPresetId: id,
            selectedAvatarUrl: url
        });
    },

    /**
     * 完成设置
     */
    async finish() {
        const { gender, birthday, height, weight, activityLevel, goal, calorieMin, calorieMax, bmr, tdee, selectedAvatarUrl } = this.data;

        const userInfo = {
            gender,
            birthday,
            height: parseFloat(height),
            weight: parseFloat(weight),
            activityLevel,
            goal,
            calorieMin,
            calorieMax,
            bmr,
            tdee,
            avatarUrl: selectedAvatarUrl || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // 保存到本地
        wx.setStorageSync('userInfo', userInfo);

        // 更新全局数据
        app.globalData.userInfo = userInfo;
        app.updateDailySummary();

        // 同步到云端
        const supabase = require('../../utils/supabase.js');
        supabase.userProfile.save(userInfo).then(() => {
            console.log('用户档案已同步到云端');
        }).catch(err => {
            console.error('云端同步失败:', err);
        });

        // 跳转到首页
        if (this.data.mode === 'edit') {
            wx.navigateBack();
        } else {
            wx.switchTab({
                url: '/pages/index/index'
            });
        }

        wx.showToast({
            title: '设置成功',
            icon: 'success'
        });
    }
});

