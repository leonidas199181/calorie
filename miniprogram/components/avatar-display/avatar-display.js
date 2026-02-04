// components/avatar-display/avatar-display.js
Component({
    properties: {
        // 形象状态: normal, happy, satisfied, overeating, stuffed
        state: {
            type: String,
            value: 'normal'
        },
        // 自定义形象URL
        avatarUrl: {
            type: String,
            value: ''
        },
        // 是否播放吃东西动画
        animating: {
            type: Boolean,
            value: false
        }
    },

    data: {
        stateEmoji: '😊',
        statusText: '今天也要健康饮食哦~',
        stateClass: 'normal',
        bgGradient: 'linear-gradient(135deg, #FFE5E5, #FFF0F0)'
    },

    observers: {
        'state': function (state) {
            this.updateStateDisplay(state);
        }
    },

    lifetimes: {
        attached() {
            this.updateStateDisplay(this.properties.state);
        }
    },

    methods: {
        updateStateDisplay(state) {
            const stateConfig = {
                normal: {
                    emoji: '😊',
                    text: '今天也要健康饮食哦~',
                    bg: 'linear-gradient(135deg, #FFE5E5, #FFF0F0)'
                },
                happy: {
                    emoji: '😋',
                    text: '吃得不错，继续保持！',
                    bg: 'linear-gradient(135deg, #FEF9E7, #FCF3CF)'
                },
                satisfied: {
                    emoji: '😌',
                    text: '接近目标了，棒棒哒！',
                    bg: 'linear-gradient(135deg, #D5F5E3, #ABEBC6)'
                },
                overeating: {
                    emoji: '😅',
                    text: '有点多了，注意控制~',
                    bg: 'linear-gradient(135deg, #FADBD8, #F5B7B1)'
                },
                stuffed: {
                    emoji: '🤢',
                    text: '吃太多啦！明天少吃点~',
                    bg: 'linear-gradient(135deg, #F5B7B1, #EC7063)'
                }
            };

            const config = stateConfig[state] || stateConfig.normal;

            this.setData({
                stateEmoji: config.emoji,
                statusText: config.text,
                stateClass: state,
                bgGradient: config.bg
            });
        },

        /**
         * 播放吃东西动画
         */
        playEatingAnimation() {
            this.setData({ animating: true });
            setTimeout(() => {
                this.setData({ animating: false });
            }, 500);
        }
    }
});
