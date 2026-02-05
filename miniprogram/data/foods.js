/**
 * 食物热量数据库
 * 数据来源：中国食物成分表
 */
module.exports = {
    version: "1.0.0",
    categories: [
        {
            id: "staple",
            name: "主食类",
            foods: [
                { id: "rice", name: "白米饭", calorie: 116, protein: 2.6, fat: 0.3, carbs: 25.6, keywords: ["米饭", "大米", "白饭"], image: "rice_bowl_color.jpg" },
                { id: "mantou", name: "馒头", calorie: 223, protein: 7.0, fat: 1.1, carbs: 47.0, keywords: ["馍馍", "白馒头"], image: "mantou_color.jpg" },
                { id: "huajuan", name: "花卷", calorie: 211, protein: 6.4, fat: 2.5, carbs: 42.0, keywords: ["卷子"], image: "huajuan_color.jpg" },
                { id: "baozi", name: "包子（猪肉）", calorie: 226, protein: 7.5, fat: 9.5, carbs: 28.0, keywords: ["肉包", "大包"], image: "baozi_color.jpg" },
                { id: "jiaozi", name: "饺子", calorie: 240, protein: 8.5, fat: 11.0, carbs: 26.0, keywords: ["水饺", "煮饺"], image: "dumplings_color.jpg" },
                { id: "chaofan", name: "炒饭", calorie: 175, protein: 4.5, fat: 6.0, carbs: 25.0, keywords: ["蛋炒饭", "扬州炒饭"], image: "fried_rice_color.jpg" },
                { id: "lamian", name: "拉面", calorie: 110, protein: 4.0, fat: 1.0, carbs: 22.0, keywords: ["兰州拉面", "牛肉面"], image: "noodles_color.jpg" }
            ]
        },
        {
            id: "meat",
            name: "肉类",
            foods: [
                { id: "hongshaorou", name: "红烧肉", calorie: 350, protein: 15.0, fat: 28.0, carbs: 8.0, keywords: ["东坡肉", "五花肉"], image: "braised_pork_color.jpg" },
                { id: "gongbaojiding", name: "宫保鸡丁", calorie: 185, protein: 16.0, fat: 10.0, carbs: 8.0, keywords: ["宫爆鸡丁"], image: "kung_pao_color.jpg" },
                { id: "yuxiangrousi", name: "鱼香肉丝", calorie: 155, protein: 12.0, fat: 8.0, carbs: 10.0, keywords: ["鱼香茄子"], image: "yuxiangrousi_color.jpg" },
                { id: "huiguorou", name: "回锅肉", calorie: 285, protein: 13.0, fat: 22.0, carbs: 8.0, keywords: ["蒜苗回锅"], image: "huiguorou_color.jpg" },
                { id: "hongshaopaigou", name: "红烧排骨", calorie: 280, protein: 18.0, fat: 20.0, carbs: 6.0, keywords: ["糖醋排骨"], image: "hongshaopaigou_color.jpg" },
                { id: "baiqieji", name: "白切鸡", calorie: 180, protein: 20.0, fat: 10.0, carbs: 0.5, keywords: ["白斩鸡", "盐焗鸡"], image: "baiqieji_color.jpg" }
            ]
        },
        {
            id: "seafood",
            name: "海鲜类",
            foods: [
                { id: "qingzhengyu", name: "清蒸鱼", calorie: 110, protein: 18.0, fat: 3.5, carbs: 1.0, keywords: ["蒸鱼", "清蒸鲈鱼"], image: "steamed_fish_color.jpg" },
                { id: "hongshaoyu", name: "红烧鱼", calorie: 135, protein: 16.0, fat: 5.0, carbs: 6.0, keywords: ["红烧鲤鱼"], image: "hongshaoyu_color.jpg" },
                { id: "youmendaxia", name: "油焖大虾", calorie: 120, protein: 18.0, fat: 4.0, carbs: 3.0, keywords: ["油焖虾"], image: "youmendaxia_color.jpg" },
                { id: "malaxiaolongxia", name: "麻辣小龙虾", calorie: 90, protein: 15.0, fat: 2.0, carbs: 3.0, keywords: ["小龙虾"], image: "xiaolongxia_color.jpg" }
            ]
        },
        {
            id: "vegetable",
            name: "蔬菜类",
            foods: [
                { id: "fanqiechaojidan", name: "番茄炒蛋", calorie: 85, protein: 6.0, fat: 5.0, carbs: 5.0, keywords: ["西红柿炒鸡蛋"], image: "tomato_eggs_color.jpg" },
                { id: "mapodoufu", name: "麻婆豆腐", calorie: 135, protein: 8.0, fat: 9.0, carbs: 5.0, keywords: ["麻辣豆腐"], image: "mapo_tofu_color.jpg" },
                { id: "qingchaoshishu", name: "清炒时蔬", calorie: 45, protein: 2.0, fat: 3.0, carbs: 3.0, keywords: ["炒青菜", "炒油麦菜"], image: "qingcaishishu_color.jpg" },
                { id: "suanlatudousi", name: "酸辣土豆丝", calorie: 75, protein: 2.0, fat: 3.0, carbs: 10.0, keywords: ["炒土豆丝"], image: "suanlatudousi_color.jpg" },
                { id: "disanxian", name: "地三鲜", calorie: 115, protein: 3.0, fat: 8.0, carbs: 9.0, keywords: ["茄子土豆青椒"], image: "disanxian_color.jpg" },
                { id: "liangbanhuanggua", name: "凉拌黄瓜", calorie: 20, protein: 0.8, fat: 0.5, carbs: 3.0, keywords: ["拍黄瓜"], image: "liangbanhuanggua_color.jpg" }
            ]
        },
        {
            id: "soup",
            name: "汤粥类",
            foods: [
                { id: "baizhou", name: "白粥", calorie: 46, protein: 1.0, fat: 0.2, carbs: 10.0, keywords: ["稀饭", "大米粥"], image: "baizhou_color.jpg" },
                { id: "pidanshourohuzhou", name: "皮蛋瘦肉粥", calorie: 65, protein: 4.5, fat: 1.5, carbs: 9.0, keywords: ["瘦肉粥"], image: "pidanzhou_color.jpg" },
                { id: "jidantang", name: "鸡蛋汤", calorie: 35, protein: 3.0, fat: 2.0, carbs: 1.5, keywords: ["蛋花汤"], image: "jidantang_color.jpg" },
                { id: "fanqiedantang", name: "番茄蛋汤", calorie: 40, protein: 2.5, fat: 2.0, carbs: 3.0, keywords: ["西红柿蛋汤"], image: "fanqiedantang.jpg" }
            ]
        },
        {
            id: "drink",
            name: "饮品类",
            foods: [
                { id: "naicha", name: "奶茶", calorie: 65, protein: 1.0, fat: 2.5, carbs: 10.0, keywords: ["珍珠奶茶"], image: "naicha.jpg" },
                { id: "kele", name: "可乐", calorie: 42, protein: 0.0, fat: 0.0, carbs: 10.5, keywords: ["雪碧", "汽水"], image: "kele.jpg" },
                { id: "niunai", name: "牛奶", calorie: 65, protein: 3.2, fat: 3.5, carbs: 5.0, keywords: ["纯牛奶"], image: "niunai.jpg" },
                { id: "doujiang", name: "豆浆", calorie: 35, protein: 3.0, fat: 1.5, carbs: 2.5, keywords: ["原味豆浆"], image: "doujiang.jpg" }
            ]
        },
        {
            id: "fruit",
            name: "水果类",
            foods: [
                { id: "pingguo", name: "苹果", calorie: 52, protein: 0.3, fat: 0.2, carbs: 13.5, keywords: ["红苹果"], image: "pingguo.jpg" },
                { id: "xiangjiao", name: "香蕉", calorie: 89, protein: 1.0, fat: 0.3, carbs: 22.5, keywords: ["香蕉"], image: "xiangjiao.jpg" },
                { id: "xigua", name: "西瓜", calorie: 30, protein: 0.6, fat: 0.1, carbs: 7.5, keywords: ["西瓜"], image: "xigua.jpg" },
                { id: "chengzi", name: "橙子", calorie: 47, protein: 1.0, fat: 0.1, carbs: 11.5, keywords: ["橘子", "桔子"], image: "chengzi.jpg" }
            ]
        }
    ]
};
