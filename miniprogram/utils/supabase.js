/**
 * Supabase 客户端
 * 用于云端数据存储
 */

const supabaseConfig = {
    url: 'https://walpgtbxqtyxkuoowlja.supabase.co',
    anonKey: 'sb_publishable_vi3ILsxo8j8_yVlebfgWnQ_fFteWo25'
};

/**
 * 发送 Supabase REST API 请求
 */
async function supabaseRequest(endpoint, options = {}) {
    const { method = 'GET', data, select, filters } = options;

    let url = `${supabaseConfig.url}/rest/v1/${endpoint}`;

    // 添加查询参数
    const params = [];
    if (select) params.push(`select=${select}`);
    if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
            params.push(`${key}=eq.${value}`);
        });
    }
    if (params.length > 0) {
        url += '?' + params.join('&');
    }

    return new Promise((resolve, reject) => {
        wx.request({
            url,
            method,
            header: {
                'apikey': supabaseConfig.anonKey,
                'Authorization': `Bearer ${supabaseConfig.anonKey}`,
                'Content-Type': 'application/json',
                'Prefer': method === 'POST' ? 'return=representation' : undefined
            },
            data: data,
            success: (res) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(res.data);
                } else {
                    console.error('Supabase 错误:', res);
                    reject(new Error(`Supabase error: ${res.statusCode}`));
                }
            },
            fail: (err) => {
                console.error('请求失败:', err);
                reject(err);
            }
        });
    });
}

/**
 * 获取设备唯一ID（用于区分用户）
 */
function getDeviceId() {
    let deviceId = wx.getStorageSync('device_id');
    if (!deviceId) {
        deviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        wx.setStorageSync('device_id', deviceId);
    }
    return deviceId;
}

const supabase = {
    /**
     * 用户档案相关
     */
    userProfile: {
        /**
         * 获取用户档案
         */
        async get() {
            try {
                const deviceId = getDeviceId();
                const data = await supabaseRequest('user_profiles', {
                    filters: { device_id: deviceId }
                });
                return data.length > 0 ? data[0] : null;
            } catch (error) {
                console.error('获取用户档案失败:', error);
                return null;
            }
        },

        /**
         * 保存用户档案（创建或更新）
         */
        async save(userInfo) {
            try {
                const deviceId = getDeviceId();
                const existing = await this.get();

                const profileData = {
                    device_id: deviceId,
                    gender: userInfo.gender,
                    birthday: userInfo.birthday,
                    height: userInfo.height,
                    weight: userInfo.weight,
                    activity_level: userInfo.activityLevel,
                    goal: userInfo.goal,
                    calorie_min: userInfo.calorieMin,
                    calorie_max: userInfo.calorieMax,
                    avatar_url: userInfo.avatarUrl || null,
                    updated_at: new Date().toISOString()
                };

                if (existing) {
                    // 更新
                    await supabaseRequest(`user_profiles?device_id=eq.${deviceId}`, {
                        method: 'PATCH',
                        data: profileData
                    });
                } else {
                    // 创建
                    profileData.created_at = new Date().toISOString();
                    await supabaseRequest('user_profiles', {
                        method: 'POST',
                        data: profileData
                    });
                }

                return true;
            } catch (error) {
                console.error('保存用户档案失败:', error);
                return false;
            }
        }
    },

    /**
     * 饮食记录相关
     */
    foodRecords: {
        /**
         * 获取某天的记录
         */
        async getByDate(date) {
            try {
                const deviceId = getDeviceId();
                const data = await supabaseRequest(`food_records?device_id=eq.${deviceId}&record_date=eq.${date}&order=created_at.desc`);
                return data || [];
            } catch (error) {
                console.error('获取记录失败:', error);
                return [];
            }
        },

        /**
         * 添加记录
         */
        async add(record, date) {
            try {
                const deviceId = getDeviceId();
                const recordData = {
                    device_id: deviceId,
                    food_id: record.foodId,
                    food_name: record.name,
                    calorie: record.calorie,
                    portion: record.portion,
                    image_url: record.imageUrl || null,
                    record_date: date,
                    created_at: new Date().toISOString()
                };

                const result = await supabaseRequest('food_records', {
                    method: 'POST',
                    data: recordData
                });

                return result.length > 0 ? result[0] : null;
            } catch (error) {
                console.error('添加记录失败:', error);
                return null;
            }
        },

        /**
         * 删除记录
         */
        async delete(recordId) {
            try {
                await supabaseRequest(`food_records?id=eq.${recordId}`, {
                    method: 'DELETE'
                });
                return true;
            } catch (error) {
                console.error('删除记录失败:', error);
                return false;
            }
        }
    },

    /**
     * 同步本地数据到云端
     */
    async syncLocalToCloud() {
        try {
            // 同步用户档案
            const localUserInfo = wx.getStorageSync('userInfo');
            if (localUserInfo) {
                await this.userProfile.save(localUserInfo);
            }

            // 同步今日记录
            const today = new Date().toISOString().split('T')[0];
            const localRecords = wx.getStorageSync(`records_${today}`) || [];

            for (const record of localRecords) {
                await this.foodRecords.add(record, today);
            }

            console.log('数据同步完成');
            return true;
        } catch (error) {
            console.error('同步失败:', error);
            return false;
        }
    }
};

module.exports = supabase;
