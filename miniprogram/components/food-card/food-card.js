// components/food-card/food-card.js
Component({
    properties: {
        // 食物ID
        foodId: {
            type: String,
            value: ''
        },
        // 食物名称
        name: {
            type: String,
            value: ''
        },
        // 热量
        calorie: {
            type: Number,
            value: 0
        },
        // 份量 (克)
        portion: {
            type: Number,
            value: 0
        },
        // 图片URL
        imageUrl: {
            type: String,
            value: ''
        },
        // 是否显示加号
        showPlus: {
            type: Boolean,
            value: false
        },
        // 是否显示操作按钮
        showAction: {
            type: Boolean,
            value: false
        },
        // 操作按钮图标
        actionIcon: {
            type: String,
            value: '×'
        }
    },

    methods: {
        onTap() {
            this.triggerEvent('tap', {
                foodId: this.properties.foodId,
                name: this.properties.name,
                calorie: this.properties.calorie,
                portion: this.properties.portion
            });
        },

        onAction() {
            this.triggerEvent('action', {
                foodId: this.properties.foodId
            });
        }
    }
});
