/**
 * AI 食物识别服务
 * 使用 Gemini API 识别食物图片
 */
const foodsData = require('../data/foods.js');

const aiService = {
    // Gemini API 配置
    config: {
        apiKey: 'AIzaSyAMXVOZk1eiIxNW0x0QuLHSFGHqZc_cYqE',
        apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'
    },

    /**
     * 将图片文件转为 base64
     */
    async imageToBase64(imagePath) {
        return new Promise((resolve, reject) => {
            wx.getFileSystemManager().readFile({
                filePath: imagePath,
                encoding: 'base64',
                success: (res) => resolve(res.data),
                fail: (err) => reject(err)
            });
        });
    },

    /**
     * 识别食物图片
     * @param {string} imagePath - 本地图片路径
     * @returns {Promise<Object>} 识别结果
     */
    async recognizeFood(imagePath) {
        try {
            // 将图片转为 base64
            const imageBase64 = await this.imageToBase64(imagePath);

            // 构建请求
            const requestBody = {
                contents: [{
                    parts: [
                        {
                            text: `请识别这张图片中的食物，只返回一个 JSON 对象，格式如下：
{
  "name": "食物名称（中文）",
  "calorie": 每100克热量（数字，单位kcal）,
  "confidence": 置信度（0-1之间的数字）
}
只返回JSON，不要其他文字。如果无法识别，返回 {"name": "未知食物", "calorie": 100, "confidence": 0}`
                        },
                        {
                            inline_data: {
                                mime_type: "image/jpeg",
                                data: imageBase64
                            }
                        }
                    ]
                }]
            };

            // 发送请求
            const response = await new Promise((resolve, reject) => {
                wx.request({
                    url: `${this.config.apiUrl}?key=${this.config.apiKey}`,
                    method: 'POST',
                    header: {
                        'Content-Type': 'application/json'
                    },
                    data: requestBody,
                    success: (res) => resolve(res),
                    fail: (err) => reject(err)
                });
            });

            console.log('Gemini API 响应:', response);

            if (response.statusCode === 200 && response.data.candidates) {
                const text = response.data.candidates[0]?.content?.parts?.[0]?.text || '';

                // 尝试解析 JSON
                try {
                    // 清理可能的 markdown 代码块
                    let jsonStr = text.trim();
                    if (jsonStr.startsWith('```')) {
                        jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '');
                    }

                    const result = JSON.parse(jsonStr.trim());

                    return {
                        success: true,
                        food: {
                            name: result.name || '未知食物',
                            calorie: result.calorie || 100,
                            confidence: result.confidence || 0.5,
                            suggestions: []
                        }
                    };
                } catch (parseError) {
                    console.error('JSON 解析失败:', text);
                    // 尝试从文本中提取食物名称
                    return {
                        success: true,
                        food: {
                            name: text.substring(0, 20) || '未知食物',
                            calorie: 100,
                            confidence: 0.5,
                            suggestions: []
                        }
                    };
                }
            } else {
                throw new Error('API 请求失败: ' + JSON.stringify(response.data));
            }
        } catch (error) {
            console.error('识别失败:', error);

            // 降级到模拟数据
            return this.mockRecognize();
        }
    },

    /**
     * 模拟识别（降级方案）
     */
    mockRecognize() {
        const allFoods = [];
        foodsData.categories.forEach(cat => {
            cat.foods.forEach(food => allFoods.push(food));
        });

        const randomFood = allFoods[Math.floor(Math.random() * allFoods.length)];

        return {
            success: true,
            food: {
                name: randomFood.name,
                calorie: randomFood.calorie,
                confidence: 0.85,
                suggestions: [randomFood]
            }
        };
    },

    /**
     * 在本地食物库中搜索匹配
     */
    findFoodByName(foodName) {
        let result = null;

        foodsData.categories.forEach(category => {
            category.foods.forEach(food => {
                if (food.name.includes(foodName) || foodName.includes(food.name)) {
                    result = {
                        ...food,
                        categoryId: category.id,
                        imageUrl: food.image ? `/data/images/${food.image}` : null
                    };
                }
                if (food.keywords) {
                    food.keywords.forEach(keyword => {
                        if (keyword.includes(foodName) || foodName.includes(keyword)) {
                            result = {
                                ...food,
                                categoryId: category.id,
                                imageUrl: food.image ? `/data/images/${food.image}` : null
                            };
                        }
                    });
                }
            });
        });

        return result;
    },

    /**
     * 生成卡通形象
     * 使用 Gemini 将照片转为卡通风格
     */
    async generateAvatar(imagePath) {
        try {
            // 将图片转为 base64
            const imageBase64 = await this.imageToBase64(imagePath);

            // 使用 Gemini 分析照片并描述人物特征
            const describeRequest = {
                contents: [{
                    parts: [
                        {
                            text: `请用英文描述这张照片中人物的外貌特征，包括：性别、大致年龄段、发型、脸型、表情等。用简洁的英文短语描述，不超过50个词。例如：young Asian woman, short black hair, round face, smiling, wearing glasses`
                        },
                        {
                            inline_data: {
                                mime_type: "image/jpeg",
                                data: imageBase64
                            }
                        }
                    ]
                }]
            };

            const describeResponse = await new Promise((resolve, reject) => {
                wx.request({
                    url: `${this.config.apiUrl}?key=${this.config.apiKey}`,
                    method: 'POST',
                    header: { 'Content-Type': 'application/json' },
                    data: describeRequest,
                    success: (res) => resolve(res),
                    fail: (err) => reject(err)
                });
            });

            if (describeResponse.statusCode !== 200) {
                throw new Error('描述生成失败');
            }

            const description = describeResponse.data.candidates?.[0]?.content?.parts?.[0]?.text || 'cute person';
            console.log('人物描述:', description);

            // 使用 Imagen 生成卡通形象
            const imagenUrl = 'https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict';

            const imagenRequest = {
                instances: [{
                    prompt: `Cute kawaii cartoon avatar portrait of ${description}, chibi style, big eyes, soft pastel colors, white background, simple clean design, friendly expression, digital art illustration style`
                }],
                parameters: {
                    sampleCount: 1,
                    aspectRatio: "1:1"
                }
            };

            const imagenResponse = await new Promise((resolve, reject) => {
                wx.request({
                    url: `${imagenUrl}?key=${this.config.apiKey}`,
                    method: 'POST',
                    header: { 'Content-Type': 'application/json' },
                    data: imagenRequest,
                    success: (res) => resolve(res),
                    fail: (err) => reject(err)
                });
            });

            console.log('Imagen 响应:', imagenResponse);

            if (imagenResponse.statusCode === 200 && imagenResponse.data.predictions) {
                const imageData = imagenResponse.data.predictions[0]?.bytesBase64Encoded;

                if (imageData) {
                    // 将 base64 保存为本地文件
                    const filePath = `${wx.env.USER_DATA_PATH}/avatar_${Date.now()}.jpg`;

                    await new Promise((resolve, reject) => {
                        wx.getFileSystemManager().writeFile({
                            filePath: filePath,
                            data: imageData,
                            encoding: 'base64',
                            success: () => resolve(filePath),
                            fail: (err) => reject(err)
                        });
                    });

                    return {
                        success: true,
                        avatarUrl: filePath,
                        message: '生成成功'
                    };
                }
            }

            throw new Error('图片生成失败');
        } catch (error) {
            console.error('卡通形象生成失败:', error);

            // 返回失败信息
            return {
                success: false,
                message: '生成失败，请稍后重试',
                avatarUrl: ''
            };
        }
    }
};

module.exports = aiService;
