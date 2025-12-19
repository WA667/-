/**
 * 医疗健康应用 - API 服务
 */
// 自动获取当前服务器地址
const API_BASE_URL = window.location.origin + '/api';

// 获取存储的 token
function getToken() {
  return localStorage.getItem('authToken');
}

// 设置 token
function setToken(token) {
  localStorage.setItem('authToken', token);
}

// 清除 token
function clearToken() {
  localStorage.removeItem('authToken');
}

// 通用请求方法
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        clearToken();
        window.location.href = 'login.html';
      }
      throw new Error(data.message || '请求失败');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ==================== 认证相关 ====================
const AuthAPI = {
  // 注册
  register: (username, password, name) => 
    request('/auth/register', {
      method: 'POST',
      body: { username, password, name }
    }),

  // 登录
  login: async (username, password) => {
    const result = await request('/auth/login', {
      method: 'POST',
      body: { username, password }
    });
    if (result.data?.token) {
      setToken(result.data.token);
    }
    return result;
  },

  // 登出
  logout: () => {
    clearToken();
    localStorage.removeItem('userData');
  },

  // 检查是否已登录
  isLoggedIn: () => !!getToken()
};

// ==================== 用户相关 ====================
const UserAPI = {
  // 获取用户信息
  getProfile: () => request('/user/profile'),

  // 更新基本信息
  updateProfile: (data) => 
    request('/user/profile', { method: 'PUT', body: data }),

  // 更新用户名
  updateName: (name) => 
    request('/user/profile/name', { method: 'PUT', body: { name } }),

  // 更新头像
  updateAvatar: (avatar) => 
    request('/user/profile/avatar', { method: 'PUT', body: { avatar } }),

  // 更新医疗历史
  updateMedicalHistory: (data) => 
    request('/user/medical-history', { method: 'PUT', body: data }),

  // 添加基础疾病
  addChronicDisease: (disease_name) => 
    request('/user/chronic-diseases', { method: 'POST', body: { disease_name } }),

  // 删除基础疾病
  deleteChronicDisease: (id) => 
    request(`/user/chronic-diseases/${id}`, { method: 'DELETE' }),

  // 添加不良嗜好
  addBadHabit: (habit_name) => 
    request('/user/bad-habits', { method: 'POST', body: { habit_name } }),

  // 删除不良嗜好
  deleteBadHabit: (id) => 
    request(`/user/bad-habits/${id}`, { method: 'DELETE' }),

  // 紧急联系人
  addEmergencyContact: (data) => 
    request('/user/emergency-contacts', { method: 'POST', body: data }),

  updateEmergencyContact: (id, data) => 
    request(`/user/emergency-contacts/${id}`, { method: 'PUT', body: data }),

  deleteEmergencyContact: (id) => 
    request(`/user/emergency-contacts/${id}`, { method: 'DELETE' }),

  // 更新设置
  updateSettings: (data) => 
    request('/user/settings', { method: 'PUT', body: data })
};

// ==================== 健康记录相关 ====================
const HealthAPI = {
  // 获取分诊记录
  getTriageRecords: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/health/triage-records${query ? '?' + query : ''}`);
  },

  // 添加分诊记录
  addTriageRecord: (data) => 
    request('/health/triage-records', { method: 'POST', body: data }),

  // 获取单条记录
  getTriageRecord: (id) => 
    request(`/health/triage-records/${id}`),

  // 删除记录
  deleteTriageRecord: (id) => 
    request(`/health/triage-records/${id}`, { method: 'DELETE' }),

  // 获取健康数据
  getHealthData: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/health/health-data${query ? '?' + query : ''}`);
  },

  // 添加健康数据
  addHealthData: (data) => 
    request('/health/health-data', { method: 'POST', body: data }),

  // 获取健康统计
  getHealthStats: (days = 7) => 
    request(`/health/health-stats?days=${days}`)
};

// ==================== 提醒相关 ====================
const ReminderAPI = {
  // 获取提醒列表
  getReminders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/reminders${query ? '?' + query : ''}`);
  },

  // 添加提醒
  addReminder: (data) => 
    request('/reminders', { method: 'POST', body: data }),

  // 更新提醒
  updateReminder: (id, data) => 
    request(`/reminders/${id}`, { method: 'PUT', body: data }),

  // 标记完成
  completeReminder: (id) => 
    request(`/reminders/${id}/complete`, { method: 'PUT' }),

  // 删除提醒
  deleteReminder: (id) => 
    request(`/reminders/${id}`, { method: 'DELETE' })
};

// ==================== 科室相关 ====================
const DepartmentAPI = {
  // 获取所有科室
  getDepartments: (category) => {
    const query = category ? `?category=${category}` : '';
    return request(`/departments${query}`);
  },

  // 获取科室详情
  getDepartment: (id) => 
    request(`/departments/${id}`),

  // 搜索科室
  searchDepartments: (keyword) => 
    request(`/departments/search/by-symptom?keyword=${encodeURIComponent(keyword)}`),

  // 症状推荐科室
  recommendDepartments: (symptoms) => 
    request('/departments/recommend', { method: 'POST', body: { symptoms } })
};

// ==================== 文章相关 ====================
const ArticleAPI = {
  // 获取文章列表
  getArticles: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/articles${query ? '?' + query : ''}`);
  },

  // 获取文章详情
  getArticle: (id) => 
    request(`/articles/${id}`),

  // 获取分类
  getCategories: () => 
    request('/articles/meta/categories'),

  // 搜索文章
  searchArticles: (keyword) => 
    request(`/articles/search/keyword?keyword=${encodeURIComponent(keyword)}`)
};

// ==================== 通知相关 ====================
const NotificationAPI = {
  // 获取通知列表
  getNotifications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/notifications${query ? '?' + query : ''}`);
  },

  // 标记已读
  markAsRead: (id) => 
    request(`/notifications/${id}/read`, { method: 'PUT' }),

  // 全部标记已读
  markAllAsRead: () => 
    request('/notifications/read-all', { method: 'PUT' }),

  // 删除通知
  deleteNotification: (id) => 
    request(`/notifications/${id}`, { method: 'DELETE' })
};

// ==================== 医院相关 ====================
const HospitalAPI = {
  // 缓存医院信息
  cacheHospital: (data) => 
    request('/hospitals/cache', { method: 'POST', body: data }),

  // 获取缓存的医院
  getCachedHospitals: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/hospitals/cached${query ? '?' + query : ''}`);
  },

  // 收藏医院
  addFavorite: (hospital_id) => 
    request('/hospitals/favorites', { method: 'POST', body: { hospital_id } }),

  // 取消收藏
  removeFavorite: (hospital_id) => 
    request(`/hospitals/favorites/${hospital_id}`, { method: 'DELETE' }),

  // 获取收藏的医院
  getFavorites: () => 
    request('/hospitals/favorites')
};

// 导出
window.API = {
  Auth: AuthAPI,
  User: UserAPI,
  Health: HealthAPI,
  Reminder: ReminderAPI,
  Department: DepartmentAPI,
  Article: ArticleAPI,
  Notification: NotificationAPI,
  Hospital: HospitalAPI
};
