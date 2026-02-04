// components/calorie-ring/calorie-ring.js
Component({
    properties: {
        // 当前摄入热量
        currentCalorie: {
            type: Number,
            value: 0
        },
        // 最低目标
        minCalorie: {
            type: Number,
            value: 1500
        },
        // 最高目标
        maxCalorie: {
            type: Number,
            value: 2000
        }
    },

    data: {
        progressDeg: 0,
        percentage: 0,
        percentClass: 'normal',
        ringColor: '#4ECDC4'
    },

    observers: {
        'currentCalorie, minCalorie, maxCalorie': function (current, min, max) {
            this.updateProgress(current, min, max);
        }
    },

    lifetimes: {
        attached() {
            this.updateProgress(
                this.properties.currentCalorie,
                this.properties.minCalorie,
                this.properties.maxCalorie
            );
        }
    },

    methods: {
        updateProgress(current, min, max) {
            const target = (min + max) / 2;
            const percentage = Math.min(Math.round((current / target) * 100), 200);
            const progressDeg = Math.min((percentage / 100) * 360, 360);

            let percentClass = 'normal';
            let ringColor = '#4ECDC4'; // 青色 - 正常

            if (percentage >= 130) {
                percentClass = 'danger';
                ringColor = '#E74C3C'; // 红色 - 严重超标
            } else if (percentage >= 100) {
                percentClass = 'warning';
                ringColor = '#F1C40F'; // 黄色 - 超标
            } else if (percentage >= 80) {
                percentClass = 'good';
                ringColor = '#2ECC71'; // 绿色 - 良好
            }

            this.setData({
                progressDeg,
                percentage,
                percentClass,
                ringColor
            });
        }
    }
});
