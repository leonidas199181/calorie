// pages/record/record.js
const app = getApp();
const foodsData = require('../../data/foods.js');
const aiService = require('../../utils/ai-service.js');

Page({
    data: {
        searchKeyword: '',
        categories: [],
        currentCategory: 'all',
        allFoods: [],
        displayFoods: [],

        // 弹窗相关
        showModal: false,
        selectedFood: null,
        portion: 100,
        calculatedCalorie: 0,

        // 识别状态
        isRecognizing: false
    },

    onLoad() {
        this.initFoodsData();
    },

    /**
     * 初始化食物数据
     */
    initFoodsData() {
        const categories = [
            { id: 'all', name: '全部' },
            ...foodsData.categories.map(c => ({ id: c.id, name: c.name }))
        ];

        let allFoods = [];
        foodsData.categories.forEach(category => {
            category.foods.forEach(food => {
                allFoods.push({
                    ...food,
                    categoryId: category.id,
                    imageUrl: food.image ? `/data/images/${food.image}` : null
                });
            });
        });

        this.setData({
            categories,
            allFoods,
            displayFoods: allFoods.slice(0, 20)
        });
    },

    /**
     * 搜索输入
     */
    onSearchInput(e) {
        const keyword = e.detail.value.trim().toLowerCase();
        this.setData({ searchKeyword: keyword });
        this.filterFoods();
    },

    /**
     * 选择分类
     */
    selectCategory(e) {
        const categoryId = e.currentTarget.dataset.id;
        this.setData({ currentCategory: categoryId });
        this.filterFoods();
    },

    /**
     * 过滤食物
     */
    filterFoods() {
        const { allFoods, currentCategory, searchKeyword } = this.data;

        let filtered = allFoods;

        if (currentCategory !== 'all') {
            filtered = filtered.filter(f => f.categoryId === currentCategory);
        }

        if (searchKeyword) {
            filtered = filtered.filter(f => {
                const nameMatch = f.name.toLowerCase().includes(searchKeyword);
                const keywordMatch = f.keywords && f.keywords.some(k => k.includes(searchKeyword));
                return nameMatch || keywordMatch;
            });
        }

        this.setData({ displayFoods: filtered });
    },

    /**
     * 选择食物
     */
    selectFood(e) {
        const food = e.currentTarget.dataset.food;
        this.setData({
            showModal: true,
            selectedFood: food,
            portion: 100,
            calculatedCalorie: food.calorie
        });
    },

    /**
     * 份量输入
     */
    onPortionInput(e) {
        const portion = parseInt(e.detail.value) || 0;
        const calorie = Math.round((this.data.selectedFood.calorie * portion) / 100);
        this.setData({
            portion,
            calculatedCalorie: calorie
        });
    },

    /**
     * 确认添加
     */
    async confirmAdd() {
        const { selectedFood, portion, calculatedCalorie } = this.data;

        if (portion <= 0) {
            wx.showToast({ title: '请输入份量', icon: 'none' });
            return;
        }

        const record = {
            id: Date.now().toString(),
            foodId: selectedFood.id,
            name: selectedFood.name,
            portion: portion,
            calorie: calculatedCalorie,
            imageUrl: selectedFood.imageUrl,
            createdAt: new Date().toISOString()
        };

        const today = app.getDateString();
        let records = wx.getStorageSync(`records_${today}`) || [];
        records.push(record);
        wx.setStorageSync(`records_${today}`, records);

        app.globalData.todayRecords = records;
        app.updateDailySummary();

        // 同步到云端
        const supabase = require('../../utils/supabase.js');
        supabase.foodRecords.add(record, today).then((cloudRecord) => {
            if (cloudRecord) {
                // 更新本地记录的云端ID
                record.cloudId = cloudRecord.id;
                console.log('记录已同步到云端');
            }
        }).catch(err => {
            console.error('云端同步失败:', err);
        });

        this.setData({ showModal: false });

        wx.showToast({
            title: '添加成功',
            icon: 'success'
        });

        // 触发首页播放吃东西动画
        const pages = getCurrentPages();
        const indexPage = pages.find(p => p.route === 'pages/index/index');
        if (indexPage && indexPage.playEatingAnimation) {
            indexPage.playEatingAnimation();
        }
    },

    /**
     * 隐藏弹窗
     */
    hideModal() {
        this.setData({ showModal: false });
    },

    /**
     * 阻止事件冒泡
     */
    stopPropagation() { },

    /**
     * 拍照识别
     */
    takePhoto() {
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sourceType: ['camera', 'album'],
            success: async (res) => {
                const imagePath = res.tempFiles[0].tempFilePath;

                this.setData({ isRecognizing: true });
                wx.showLoading({ title: '识别中...' });

                try {
                    // 调用 AI 识别
                    const result = await aiService.recognizeFood(imagePath);

                    wx.hideLoading();
                    this.setData({ isRecognizing: false });

                    if (result.success && result.food) {
                        // 在本地库中查找匹配
                        const matchedFood = aiService.findFoodByName(result.food.name);

                        if (matchedFood) {
                            this.setData({
                                showModal: true,
                                selectedFood: matchedFood,
                                portion: 100,
                                calculatedCalorie: matchedFood.calorie
                            });
                        } else {
                            // 使用 AI 返回的结果
                            this.setData({
                                showModal: true,
                                selectedFood: {
                                    id: 'ai_' + Date.now(),
                                    name: result.food.name,
                                    calorie: result.food.calorie,
                                    imageUrl: imagePath
                                },
                                portion: 100,
                                calculatedCalorie: result.food.calorie
                            });
                        }

                        wx.showToast({
                            title: `识别: ${result.food.name}`,
                            icon: 'none',
                            duration: 2000
                        });
                    }
                } catch (error) {
                    wx.hideLoading();
                    this.setData({ isRecognizing: false });
                    wx.showToast({
                        title: '识别失败，请重试',
                        icon: 'none'
                    });
                }
            }
        });
    },

    /**
     * 手动输入
     */
    showManualInput() {
        wx.showModal({
            title: '手动输入',
            editable: true,
            placeholderText: '输入食物名称',
            success: (res) => {
                if (res.confirm && res.content) {
                    const foodName = res.content.trim();
                    const matchedFood = aiService.findFoodByName(foodName);

                    if (matchedFood) {
                        this.setData({
                            showModal: true,
                            selectedFood: matchedFood,
                            portion: 100,
                            calculatedCalorie: matchedFood.calorie
                        });
                    } else {
                        // 自定义食物
                        wx.showModal({
                            title: '输入热量',
                            editable: true,
                            placeholderText: '每100g热量(kcal)',
                            success: (res2) => {
                                if (res2.confirm && res2.content) {
                                    const calorie = parseInt(res2.content) || 100;
                                    this.setData({
                                        showModal: true,
                                        selectedFood: {
                                            id: 'custom_' + Date.now(),
                                            name: foodName,
                                            calorie: calorie,
                                            imageUrl: null
                                        },
                                        portion: 100,
                                        calculatedCalorie: calorie
                                    });
                                }
                            }
                        });
                    }
                }
            }
        });
    }
});
