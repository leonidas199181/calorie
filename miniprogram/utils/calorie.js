/**
 * 热量计算工具
 */
const calorieUtil = {
    /**
     * 计算 BMR（基础代谢率）
     * Mifflin-St Jeor 公式
     */
    calculateBMR(gender, weight, height, age) {
        if (gender === 'male') {
            return 10 * weight + 6.25 * height - 5 * age + 5;
        } else {
            return 10 * weight + 6.25 * height - 5 * age - 161;
        }
    },

    /**
     * 计算 TDEE（每日消耗热量）
     */
    calculateTDEE(bmr, activityLevel) {
        return Math.round(bmr * activityLevel);
    },

    /**
     * 计算每日热量区间
     * @param {string} goal - 目标：lose(减脂) / maintain(维持) / gain(增肌)
     */
    calculateCalorieRange(tdee, goal) {
        const ranges = {
            lose: { min: tdee - 500, max: tdee - 300 },
            maintain: { min: tdee - 100, max: tdee + 100 },
            gain: { min: tdee + 200, max: tdee + 400 }
        };

        const range = ranges[goal] || ranges.maintain;
        return {
            min: Math.round(range.min),
            max: Math.round(range.max)
        };
    },

    /**
     * 一站式计算热量区间
     */
    calculateTarget(userInfo) {
        const { gender, weight, height, birthday, activityLevel, goal } = userInfo;

        // 计算年龄
        const age = this.calculateAge(birthday);

        // 计算 BMR
        const bmr = this.calculateBMR(gender, weight, height, age);

        // 计算 TDEE
        const tdee = this.calculateTDEE(bmr, activityLevel);

        // 计算热量区间
        const { min, max } = this.calculateCalorieRange(tdee, goal);

        return {
            bmr: Math.round(bmr),
            tdee,
            calorieMin: min,
            calorieMax: max
        };
    },

    /**
     * 计算年龄
     */
    calculateAge(birthday) {
        if (!birthday) return 25; // 默认年龄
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
     * 根据热量百分比获取形象状态
     */
    getAvatarState(percentage) {
        if (percentage >= 130) return 'stuffed';      // 严重超标
        if (percentage >= 100) return 'overeating';   // 超标
        if (percentage >= 80) return 'satisfied';     // 满足
        if (percentage >= 50) return 'happy';         // 开心
        return 'normal';                              // 正常
    }
};

module.exports = calorieUtil;
