# 求职打卡小程序 - 技术设计文档

## Overview

求职打卡小程序是一个基于微信小程序原生开发的单机版应用，旨在帮助求职者（特别是应届毕业生）系统化管理求职全流程。该应用采用纯前端架构，所有数据存储在用户本地设备（wx.storage），无需后端服务器。

### 核心特性

- **单机架构**: 完全基于客户端的数据存储和处理，无需服务器
- **数据持久化**: 使用微信小程序本地存储API (wx.storage) 进行数据管理
- **可视化展示**: 集成ECharts图表库实现数据统计可视化
- **提醒功能**: 利用微信小程序订阅消息机制实现定时提醒
- **离线优先**: 所有功能均可在离线环境下使用

### 技术栈

- **开发框架**: 微信小程序原生开发 (WXML, WXSS, JavaScript)
- **状态管理**: 页面级data + 全局storage
- **数据存储**: wx.setStorageSync / wx.getStorageSync
- **图表可视化**: echarts-for-weixin (ec-canvas组件)
- **UI组件**: 微信小程序原生组件
- **数据验证**: 自定义验证函数 + JSON Schema

### 设计约束

1. **存储限制**: 微信小程序单个用户storage上限为10MB，单个key上限1MB
2. **性能要求**: 支持至少1000条岗位记录，页面加载时间<2秒
3. **兼容性**: 支持微信小程序基础库2.0+版本
4. **设备适配**: 适配不同尺寸的移动设备屏幕

## Architecture

### 系统架构

```mermaid
graph TD
    A[微信小程序容器] --> B[页面层 Pages]
    A --> C[组件层 Components]
    A --> D[服务层 Services]
    A --> E[数据层 Storage]
    
    B --> B1[首页-打卡]
    B --> B2[岗位管理]
    B --> B3[面试记录]
    B --> B4[个人中心]
    
    C --> C1[图表组件 ec-canvas]
    C --> C2[日历组件]
    C --> C3[状态标签组件]
    C --> C4[列表组件]
    
    D --> D1[StorageService 存储服务]
    D --> D2[ValidationService 验证服务]
    D --> D3[StatisticsService 统计服务]
    D --> D4[NotificationService 提醒服务]
    
    E --> E1[CheckInData 打卡数据]
    E --> E2[JobData 岗位数据]
    E --> E3[InterviewData 面试数据]
    E --> E4[NoteData 笔记数据]
    E --> E5[SettingsData 设置数据]
```

### 分层架构


#### 1. 页面层 (Presentation Layer)
负责用户界面展示和用户交互，包含4个主要Tab页面和若干子页面。

- **首页 (Home)**: 打卡功能 + 数据概览
- **岗位管理 (Jobs)**: 岗位列表、筛选、详情、编辑
- **面试记录 (Interviews)**: 面试列表、详情、编辑
- **个人中心 (Profile)**: 数据统计、资料库、设置

#### 2. 组件层 (Component Layer)
可复用的UI组件，提高代码复用性和维护性。

- **图表组件**: 基于ECharts的饼图、折线图组件
- **日历组件**: 打卡日历视图
- **状态标签组件**: 岗位状态的可视化标签
- **列表组件**: 通用的数据列表展示组件

#### 3. 服务层 (Service Layer)
封装业务逻辑和数据操作，提供统一的API接口。

- **StorageService**: 数据持久化操作的统一接口
- **ValidationService**: 数据验证和完整性检查
- **StatisticsService**: 数据统计和计算逻辑
- **NotificationService**: 提醒功能管理

#### 4. 数据层 (Data Layer)
基于wx.storage的本地数据存储，按业务模块分类存储。


### 数据流

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as 页面层
    participant S as 服务层
    participant D as 数据层
    
    U->>P: 触发操作（如添加岗位）
    P->>S: 调用服务方法（如JobService.create）
    S->>S: 数据验证
    S->>D: 写入Storage
    D-->>S: 返回结果
    S-->>P: 返回处理结果
    P-->>U: 更新UI展示
```

## Components and Interfaces

### 核心服务接口

#### StorageService

统一的数据存储服务，封装wx.storage操作，提供CRUD接口。

```javascript
class StorageService {
  /**
   * 保存数据到storage
   * @param {string} key - 存储键名
   * @param {any} data - 要存储的数据
   * @returns {boolean} 是否成功
   */
  save(key, data)
  
  /**
   * 从storage读取数据
   * @param {string} key - 存储键名
   * @param {any} defaultValue - 默认值
   * @returns {any} 读取的数据
   */
  get(key, defaultValue)
  
  /**
   * 删除storage中的数据
   */

  /**
   * @param {string} key - 存储键名
   * @returns {boolean} 是否成功
   */
  remove(key)
  
  /**
   * 清空所有数据
   * @returns {boolean} 是否成功
   */
  clear()
  
  /**
   * 获取存储空间使用情况
   * @returns {Object} {used: number, limit: number}
   */
  getStorageInfo()
}
```

#### ValidationService

数据验证服务，确保数据完整性和合法性。

```javascript
class ValidationService {
  /**
   * 验证岗位数据
   * @param {Object} jobData - 岗位数据对象
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validateJob(jobData)
  
  /**
   * 验证面试数据
   * @param {Object} interviewData - 面试数据对象
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validateInterview(interviewData)
  
  /**
   * 验证打卡数据
   * @param {Object} checkInData - 打卡数据对象
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validateCheckIn(checkInData)
  
  /**
   * 验证必填字段
   * @param {Object} data - 数据对象
   * @param {string[]} requiredFields - 必填字段列表
   */

  /**
   * @returns {Object} {valid: boolean, missing: string[]}
   */
  validateRequiredFields(data, requiredFields)
}
```

#### JobService

岗位管理服务，处理岗位相关的业务逻辑。

```javascript
class JobService {
  /**
   * 创建新岗位
   * @param {Object} jobData - 岗位数据
   * @returns {Object} 创建的岗位对象（包含生成的ID）
   */
  createJob(jobData)
  
  /**
   * 更新岗位
   * @param {string} jobId - 岗位ID
   * @param {Object} updates - 更新的字段
   * @returns {boolean} 是否成功
   */
  updateJob(jobId, updates)
  
  /**
   * 删除岗位及关联的面试记录
   * @param {string} jobId - 岗位ID
   * @returns {boolean} 是否成功
   */
  deleteJob(jobId)
  
  /**
   * 获取所有岗位
   * @param {Object} filters - 筛选条件
   * @returns {Object[]} 岗位列表
   */
  getAllJobs(filters)
  
  /**
   * 根据ID获取岗位
   * @param {string} jobId - 岗位ID
   * @returns {Object|null} 岗位对象
   */
  getJobById(jobId)
  
  /**
   * 搜索岗位
   * @param {string} keyword - 搜索关键词
   */

  /**
   * @returns {Object[]} 匹配的岗位列表
   */
  searchJobs(keyword)
}
```

#### InterviewService

面试记录管理服务。

```javascript
class InterviewService {
  /**
   * 创建面试记录
   * @param {Object} interviewData - 面试数据（必须包含jobId）
   * @returns {Object} 创建的面试记录
   */
  createInterview(interviewData)
  
  /**
   * 更新面试记录
   * @param {string} interviewId - 面试ID
   * @param {Object} updates - 更新的字段
   * @returns {boolean} 是否成功
   */
  updateInterview(interviewId, updates)
  
  /**
   * 删除面试记录
   * @param {string} interviewId - 面试ID
   * @returns {boolean} 是否成功
   */
  deleteInterview(interviewId)
  
  /**
   * 获取所有面试记录
   * @returns {Object[]} 面试列表
   */
  getAllInterviews()
  
  /**
   * 根据岗位ID获取关联的面试记录
   * @param {string} jobId - 岗位ID
   * @returns {Object[]} 面试列表
   */
  getInterviewsByJobId(jobId)
  
  /**
   * 获取即将到来的面试（24小时内）
   */

  /**
   * @returns {Object[]} 即将到来的面试列表
   */
  getUpcomingInterviews()
}
```

#### CheckInService

打卡管理服务。

```javascript
class CheckInService {
  /**
   * 创建打卡记录
   * @param {Object} checkInData - 打卡数据
   * @returns {Object} 创建的打卡记录
   */
  createCheckIn(checkInData)
  
  /**
   * 检查今天是否已打卡
   * @returns {boolean} 是否已打卡
   */
  hasTodayCheckIn()
  
  /**
   * 获取所有打卡记录
   * @returns {Object[]} 打卡记录列表
   */
  getAllCheckIns()
  
  /**
   * 计算连续打卡天数
   * @returns {number} 连续打卡天数
   */
  getContinuousCheckInDays()
  
  /**
   * 获取打卡日历数据（按月）
   * @param {string} yearMonth - 年月格式 "YYYY-MM"
   * @returns {string[]} 已打卡日期列表
   */
  getCheckInCalendar(yearMonth)
}
```

#### StatisticsService

数据统计服务。

```javascript
class StatisticsService {
  /**
   * 计算总投递数量
   * @returns {number} 总投递数
   */
  getTotalApplications()
  
  /**
   * 计算获得面试数量
   */

  /**
   * @returns {number} 获得面试数
   */
  getInterviewCount()
  
  /**
   * 计算面试通过率
   * @returns {number} 通过率百分比
   */
  getInterviewPassRate()
  
  /**
   * 获取状态分布统计
   * @returns {Object} {status: count}
   */
  getStatusDistribution()
  
  /**
   * 获取投递趋势数据
   * @param {string} period - 统计周期 'week' | 'month'
   * @returns {Object[]} [{date, count}]
   */
  getApplicationTrend(period)
  
  /**
   * 获取投递渠道效果分析
   * @returns {Object[]} [{channel, total, interviewCount, rate}]
   */
  getChannelEffectiveness()
}
```

#### NotificationService

提醒功能服务。

```javascript
class NotificationService {
  /**
   * 请求订阅消息授权
   * @param {string[]} templateIds - 模板ID列表
   * @returns {Promise} 授权结果
   */
  requestSubscribe(templateIds)
  
  /**
   * 检查并发送面试提醒
   * @returns {Promise} 发送结果
   */
  checkAndSendInterviewReminders()
  
  /**
   * 设置打卡提醒
   * @param {string} time - 提醒时间 "HH:MM"
   */

  /**
   * @returns {boolean} 是否设置成功
   */
  setCheckInReminder(time)
  
  /**
   * 取消提醒
   * @param {string} type - 提醒类型
   * @returns {boolean} 是否成功
   */
  cancelReminder(type)
}
```

### 页面组件接口

#### 主要页面结构

**首页 (pages/home/home)**
- 打卡功能区
- 连续打卡天数展示
- 数据概览卡片（投递数、面试数、通过率）
- 快捷入口（添加岗位、添加面试）

**岗位管理页 (pages/jobs/jobs)**
- 岗位列表（支持筛选和搜索）
- 状态筛选器
- 添加岗位按钮
- 跳转到岗位详情

**岗位详情页 (pages/job-detail/job-detail)**
- 岗位完整信息展示
- 关联的面试记录列表
- 编辑/删除操作
- 添加面试按钮

**面试记录页 (pages/interviews/interviews)**
- 面试列表（按时间倒序）
- 添加面试按钮
- 跳转到面试详情

**面试详情页 (pages/interview-detail/interview-detail)**
- 面试完整信息展示
- 关联的岗位信息
- 编辑/删除操作

**个人中心页 (pages/profile/profile)**
- 数据统计入口
- 资料库入口
- 数据管理（导出/备份）
- 设置入口

## Data Models

### 核心数据模型

#### CheckIn（打卡记录）

```javascript
{
  id: String,              // 唯一标识，格式: "checkin_" + timestamp + random
  date: String,            // 打卡日期，格式: "YYYY-MM-DD"
  summary: String,         // 今日总结（可选）
  applyCount: Number,      // 今日投递数量，默认0
  interviewCount: Number,  // 今日面试数量，默认0
  createTime: Number       // 创建时间戳
}
```

**字段说明**:
- `id`: 使用时间戳+随机数确保唯一性
- `date`: 用于判断是否已打卡和日历展示
- `summary`: 可选字段，允许用户记录当日感想
- `applyCount` & `interviewCount`: 用于数据统计

#### Job（岗位记录）

```javascript
{
  id: String,              // 唯一标识，格式: "job_" + timestamp + random
  companyName: String,     // 公司名称（必填）
  position: String,        // 岗位名称（必填）
  type: String,            // 岗位类型: "实习" | "秋招" | "春招" | "社招"
  location: String,        // 工作地点
  salary: String,          // 薪资范围
  applyDate: String,       // 投递时间，格式: "YYYY-MM-DD"
  channel: String,         // 投递渠道: "官网" | "内推" | "招聘网站" | "其他"
  description: String,     // 岗位描述
  status: String,          // 状态（见下方枚举）
  priority: String,        // 优先级: "高" | "中" | "低"
  notes: String,           // 备注信息
  createTime: Number,      // 创建时间戳
  updateTime: Number       // 更新时间戳
}
```

**状态枚举 (Status)**:
- `待投递`: 收藏但未投递的岗位
- `已投递`: 简历已投递
- `简历筛选中`: 等待简历筛选结果
- `待面试`: 通过简历筛选，等待面试
- `面试中`: 正在进行面试流程
- `已通过`: 收到offer
- `已拒绝`: 被拒绝或未通过
- `已放弃`: 用户主动放弃

#### Interview（面试记录）

```javascript
{
  id: String,              // 唯一标识，格式: "interview_" + timestamp + random
  jobId: String,           // 关联的岗位ID（必填）
  interviewDate: String,   // 面试时间，格式: "YYYY-MM-DD HH:mm"
  round: String,           // 面试轮次: "一面" | "二面" | "三面" | "终面" | "HR面"
  format: String,          // 面试形式: "线上" | "线下"
  interviewer: String,     // 面试官信息
  questions: Array,        // 面试问题列表，String[]
  selfEvaluation: String,  // 面试表现自评
  result: String,          // 面试结果: "待定" | "通过" | "未通过"
  improvement: String,     // 待改进点
  notes: String,           // 其他备注
  createTime: Number       // 创建时间戳
}
```

**字段说明**:
- `jobId`: 外键，关联到Job表，用于数据一致性
- `questions`: 数组类型，支持记录多个面试问题
- `interviewDate`: 包含日期和时间，用于提醒功能

#### Note（笔记/资料）

```javascript
{
  id: String,              // 唯一标识，格式: "note_" + timestamp + random
  category: String,        // 分类: "个人信息" | "面试题" | "面试经验" | "求职技巧" | "自我介绍"
  title: String,           // 标题（必填）
  content: String,         // 内容（必填）
  createTime: Number,      // 创建时间戳
  updateTime: Number       // 更新时间戳
}
```

#### Settings（用户设置）

```javascript
{
  checkInReminder: {
    enabled: Boolean,      // 是否启用打卡提醒
    time: String          // 提醒时间 "HH:MM"
  },
  interviewReminder: {
    enabled: Boolean       // 是否启用面试提醒
  },
  theme: String,          // 主题: "简洁" | "商务"
  version: String         // 数据结构版本号，用于数据迁移
}
```

### Storage Key 设计

为了优化性能和存储空间，采用分模块存储策略：

```javascript
const STORAGE_KEYS = {
  CHECK_INS: 'checkIns',           // 打卡记录数组
  JOBS: 'jobs',                    // 岗位记录数组
  INTERVIEWS: 'interviews',        // 面试记录数组
  NOTES: 'notes',                  // 笔记数组
  SETTINGS: 'settings',            // 设置对象
  USER_INFO: 'userInfo'            // 用户信息（姓名、学校等）
}
```

**存储策略**:
- 每个key对应一个数组或对象
- 读取时一次性加载整个数组到内存
- 修改后整体写回storage
- 单个key的数据量控制在1MB以内

### 数据关系

```mermaid
erDiagram
    JOB ||--o{ INTERVIEW : "has many"
    JOB {
        string id PK
        string companyName
        string position
        string status
        timestamp createTime
    }
    INTERVIEW {
        string id PK
        string jobId FK
        string interviewDate
        string round
        timestamp createTime
    }
    CHECKIN {
        string id PK
        string date
        number applyCount
        number interviewCount
    }
    NOTE {
        string id PK
        string category
        string title
        string content
    }
```

**关键关系**:
- Job和Interview是一对多关系
- 删除Job时需级联删除关联的Interview
- CheckIn和Note是独立的数据实体

### 数据验证规则

#### Job验证规则
```javascript
const jobValidationRules = {
  companyName: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  position: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  type: {
    required: false,
    enum: ['实习', '秋招', '春招', '社招']
  },
  status: {
    required: true,
    enum: ['待投递', '已投递', '简历筛选中', '待面试', '面试中', '已通过', '已拒绝', '已放弃']
  },
  priority: {
    required: false,
    enum: ['高', '中', '低']
  }
}
```

#### Interview验证规则
```javascript
const interviewValidationRules = {
  jobId: {
    required: true,
    type: 'string',
    validate: (id) => {
      // 验证jobId对应的Job是否存在
      const job = JobService.getJobById(id);
      return job !== null;
    }
  },
  interviewDate: {
    required: true,
    type: 'string',
    pattern: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
  },
  round: {
    required: false,
    enum: ['一面', '二面', '三面', '终面', 'HR面']
  },
  format: {
    required: false,
    enum: ['线上', '线下']
  },
  result: {
    required: false,
    enum: ['待定', '通过', '未通过']
  }
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Storage Round-Trip Preservation

*For any* valid data object (CheckIn, Job, Interview, Note, Settings), serializing the object to storage and then deserializing it back SHALL produce an equivalent object with all fields preserved.

**Validates: Requirements 1.3, 2.4, 3.3, 5.3, 8.1, 11.5**

### Property 2: Unique ID Generation

*For any* sequence of record creations (CheckIn, Job, Interview, or Note), each generated ID SHALL be unique across all records of that type.

**Validates: Requirement 8.5**

### Property 3: Required Field Validation

*For any* data object missing required fields, validation SHALL fail and return an error identifying the missing fields.

**Validates: Requirements 2.1, 3.1, 8.6**

### Property 4: Foreign Key Integrity

*For any* Interview record, if the associated jobId does not reference an existing Job record, creation or validation SHALL fail with an appropriate error.

**Validates: Requirements 3.1, 12.2, 12.6**

### Property 5: Cascading Delete

*For any* Job record with associated Interview records, deleting the Job SHALL also delete all Interview records where jobId matches the deleted Job's ID.

**Validates: Requirement 12.3**

### Property 6: Status Filter Correctness

*For any* collection of Job records and any valid status value (or set of status values), filtering by that status SHALL return only Job records whose status field matches one of the specified values.

**Validates: Requirements 2.5, 10.1, 10.2**

### Property 7: Search Keyword Matching

*For any* collection of Job records and any search keyword, the search result SHALL contain only Job records where either the companyName or position field contains the keyword (case-insensitive).

**Validates: Requirements 10.3, 10.4**

### Property 8: Temporal Ordering

*For any* collection of records with timestamps (CheckIn, Interview, Note), sorting by time (ascending or descending) SHALL produce a list where each record's timestamp maintains the specified ordering relationship with adjacent records.

**Validates: Requirements 3.4, 5.7, 10.5**

### Property 9: Check-In Date Uniqueness

*For any* date, attempting to create a second CheckIn record for that date SHALL be prevented, and hasTodayCheckIn() SHALL return true after the first CheckIn is created.

**Validates: Requirement 1.6**

### Property 10: Continuous Check-In Calculation

*For any* sequence of CheckIn records, the calculated continuous check-in days SHALL equal the length of the longest consecutive sequence of dates ending with the most recent date.

**Validates: Requirement 1.5**

### Property 11: Application Count Statistics

*For any* collection of Job records, the total application count SHALL equal the number of Job records where status is not "待投递".

**Validates: Requirement 4.1**

### Property 12: Interview Opportunity Count

*For any* collection of Job records, the interview opportunity count SHALL equal the number of Job records where status is one of {"待面试", "面试中", "已通过"}.

**Validates: Requirement 4.2**

### Property 13: Interview Pass Rate Calculation

*For any* collection of Job records, if the interview opportunity count is greater than zero, the pass rate SHALL equal (count of status "已通过" / interview opportunity count) × 100; otherwise, the pass rate SHALL be 0.

**Validates: Requirement 4.3**

### Property 14: Status Distribution Completeness

*For any* collection of Job records, the sum of counts across all status values in the distribution SHALL equal the total number of Job records.

**Validates: Requirement 4.4**

### Property 15: Channel Effectiveness Calculation

*For any* collection of Job records grouped by channel, for each channel, the effectiveness rate SHALL equal (count of records with status in {"待面试", "面试中", "已通过"} / total count for that channel).

**Validates: Requirement 4.7**

### Property 16: Upcoming Interview Identification

*For any* collection of Interview records and current timestamp, getUpcomingInterviews() SHALL return only Interview records where the interviewDate is within 24 hours from the current time.

**Validates: Requirement 6.2**

### Property 17: Category Filter Correctness

*For any* collection of Note records and any category value, filtering by that category SHALL return only Note records whose category field matches the specified value.

**Validates: Requirement 5.4**

### Property 18: Data Export Completeness

*For any* application state containing Job and Interview records, exporting the data SHALL produce a JSON structure containing all Job records and all Interview records with no data loss.

**Validates: Requirement 7.1**

### Property 19: Data Import Round-Trip

*For any* valid application state, exporting the data to JSON and then importing it back (after clearing storage) SHALL restore the application to an equivalent state with all records preserved.

**Validates: Requirements 7.1, 7.3**

### Property 20: Invalid Import Rejection

*For any* malformed or invalid JSON input, the import function SHALL reject the data, return an error, and leave the existing application state unchanged.

**Validates: Requirement 7.4**

### Property 21: Associated Interview Retrieval

*For any* Job record, querying for associated Interview records SHALL return all and only those Interview records where jobId equals the Job's ID.

**Validates: Requirements 12.1, 12.5**

### Property 22: Auto-Association on Creation

*For any* Interview record created from a Job detail page context, the Interview's jobId SHALL automatically be set to the ID of the Job from whose detail page it was created.

**Validates: Requirement 12.4**

### Property 23: Settings Persistence

*For any* valid Settings object containing reminder configurations and theme preferences, saving the settings and then loading them SHALL produce an equivalent Settings object with all preferences preserved.

**Validates: Requirements 11.1, 11.2, 11.3, 11.5**

### Property 24: Status Count Accuracy

*For any* collection of Job records, for each status value, the displayed count in the filter SHALL equal the actual number of Job records with that status.

**Validates: Requirement 10.7**

### Property 25: Calendar Date Coverage

*For any* collection of CheckIn records, the calendar view data SHALL contain all unique dates from the CheckIn records and no additional dates.

**Validates: Requirement 1.4**

### Property 26: Priority Sorting Order

*For any* collection of Job records sorted by priority, records with priority "高" SHALL appear before "中", which SHALL appear before "低".

**Validates: Requirement 10.5**

### Property 27: Update Operation Correctness

*For any* existing record (Job, Interview, CheckIn, or Note) and any valid field updates, applying the update SHALL result in the record having the new field values while preserving unchanged fields and maintaining the original ID.

**Validates: Requirements 2.6, 3.5, 5.5**

### Property 28: Delete Operation Completeness

*For any* existing record (Job, Interview, CheckIn, or Note), after successful deletion, querying for that record by ID SHALL return null or indicate the record does not exist.

**Validates: Requirements 2.6, 3.5, 5.5**


## Error Handling

### Storage Errors

**Scenario**: Storage quota exceeded or storage access failure

**Handling Strategy**:
1. Wrap all `wx.setStorageSync` calls in try-catch blocks
2. When storage fails, display user-friendly error message
3. Suggest actions: "存储空间不足，请清理数据或导出备份"
4. Log error details for debugging
5. Prevent data loss by maintaining in-memory state

```javascript
function saveToStorage(key, data) {
  try {
    wx.setStorageSync(key, data);
    return { success: true };
  } catch (error) {
    console.error('Storage error:', error);
    wx.showToast({
      title: '保存失败，存储空间不足',
      icon: 'none'
    });
    return { success: false, error: error.message };
  }
}
```

### Validation Errors

**Scenario**: User submits invalid or incomplete data

**Handling Strategy**:
1. Perform validation before any database operation
2. Return structured validation errors with field-level details
3. Display validation errors in form UI
4. Prevent form submission until validation passes
5. Highlight invalid fields with visual indicators

```javascript
function validateJob(jobData) {
  const errors = [];
  
  if (!jobData.companyName || jobData.companyName.trim() === '') {
    errors.push({ field: 'companyName', message: '公司名称不能为空' });
  }
  
  if (!jobData.position || jobData.position.trim() === '') {
    errors.push({ field: 'position', message: '岗位名称不能为空' });
  }
  
  if (jobData.status && !VALID_STATUSES.includes(jobData.status)) {
    errors.push({ field: 'status', message: '无效的状态值' });
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```

### Foreign Key Constraint Violations

**Scenario**: Interview record references non-existent Job

**Handling Strategy**:
1. Validate jobId exists before creating Interview
2. Display clear error: "关联的岗位不存在，请先创建岗位"
3. Prevent orphaned Interview records
4. Provide option to select from existing Jobs
5. On Job deletion, cascade delete associated Interviews

```javascript
function createInterview(interviewData) {
  const job = JobService.getJobById(interviewData.jobId);
  
  if (!job) {
    return {
      success: false,
      error: '关联的岗位不存在'
    };
  }
  
  // Proceed with creation
  return InterviewService.create(interviewData);
}
```

### Data Corruption or Migration Errors

**Scenario**: Stored data format doesn't match expected schema

**Handling Strategy**:
1. Check data version on app startup
2. If version mismatch, attempt automatic migration
3. If migration fails, prompt user to backup and reset
4. Log migration errors for debugging
5. Provide manual data export as fallback

```javascript
function migrateData(oldData, oldVersion, newVersion) {
  try {
    if (oldVersion === '1.0' && newVersion === '2.0') {
      // Apply migration transformations
      return transformV1ToV2(oldData);
    }
    return oldData;
  } catch (error) {
    console.error('Migration failed:', error);
    wx.showModal({
      title: '数据迁移失败',
      content: '建议导出数据后重置应用',
      confirmText: '导出数据'
    });
    throw error;
  }
}
```

### Import/Export Errors

**Scenario**: Invalid JSON format during import

**Handling Strategy**:
1. Validate JSON structure before import
2. Check required fields exist
3. Verify data types match schema
4. Display detailed error message
5. Rollback on partial failure (transaction semantics)

```javascript
function importData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    
    // Validate structure
    if (!data.jobs || !Array.isArray(data.jobs)) {
      throw new Error('无效的数据格式：缺少jobs数组');
    }
    
    if (!data.interviews || !Array.isArray(data.interviews)) {
      throw new Error('无效的数据格式：缺少interviews数组');
    }
    
    // Validate each record
    for (const job of data.jobs) {
      const validation = ValidationService.validateJob(job);
      if (!validation.valid) {
        throw new Error(`岗位数据无效: ${validation.errors[0].message}`);
      }
    }
    
    // Import data
    StorageService.save('jobs', data.jobs);
    StorageService.save('interviews', data.interviews);
    
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}
```

### Network/API Errors (Notifications)

**Scenario**: Subscription message API fails

**Handling Strategy**:
1. Check user authorization status before attempting to send
2. Handle rejection gracefully
3. Cache failed notification attempts
4. Retry with exponential backoff
5. Provide alternative in-app reminders

```javascript
async function sendNotification(templateId, data) {
  try {
    await wx.requestSubscribeMessage({
      tmplIds: [templateId]
    });
    
    // Send notification via backend
    // (In standalone mode, this would be skipped)
    return { success: true };
  } catch (error) {
    if (error.errCode === 20004) {
      // User rejected authorization
      console.log('User rejected notification permission');
    }
    
    // Fall back to in-app reminder
    return { success: false, fallback: 'in-app' };
  }
}
```

### Concurrent Access Errors

**Scenario**: Multiple operations attempt to modify same data

**Handling Strategy**:
1. Use optimistic locking with version numbers
2. Detect conflicts on save
3. Prompt user to refresh and retry
4. In single-user app, conflicts are rare but possible with rapid actions

```javascript
function updateJobWithConflictDetection(jobId, updates) {
  const currentJob = JobService.getJobById(jobId);
  
  if (!currentJob) {
    return { success: false, error: '岗位不存在' };
  }
  
  // Check if updateTime has changed (another process modified it)
  if (updates._expectedUpdateTime && 
      currentJob.updateTime !== updates._expectedUpdateTime) {
    return {
      success: false,
      error: '数据已被修改，请刷新后重试'
    };
  }
  
  // Proceed with update
  updates.updateTime = Date.now();
  return JobService.updateJob(jobId, updates);
}
```

### Graceful Degradation

When features fail, the app should degrade gracefully:

1. **Charts fail to render**: Show data in table format
2. **Storage quota exceeded**: Prompt to export and clean old data
3. **Notification permission denied**: Fall back to in-app badges
4. **Date parsing errors**: Use default or current date
5. **Missing required data**: Show empty state with action prompt

### Error Logging and Monitoring

For debugging and continuous improvement:

```javascript
const ErrorLogger = {
  log(error, context) {
    const errorLog = {
      timestamp: Date.now(),
      message: error.message,
      stack: error.stack,
      context,
      appVersion: '1.0.0',
      systemInfo: wx.getSystemInfoSync()
    };
    
    // Store locally for debugging
    const logs = StorageService.get('errorLogs', []);
    logs.push(errorLog);
    
    // Keep only last 50 errors
    if (logs.length > 50) {
      logs.shift();
    }
    
    StorageService.save('errorLogs', logs);
  }
};
```


## Testing Strategy

### Overview

The testing strategy employs a dual approach combining **property-based testing** for universal correctness guarantees and **example-based unit testing** for specific scenarios and edge cases.

### Property-Based Testing (PBT)

Property-based tests validate the 28 correctness properties defined in this document. Each test runs a minimum of **100 iterations** with randomly generated inputs to ensure comprehensive coverage.

#### PBT Library Selection

**Recommended**: [fast-check](https://github.com/dubzzz/fast-check) for JavaScript

**Why fast-check**:
- Mature and actively maintained
- Excellent shrinking capabilities for debugging failures
- Integrates well with Jest/Mocha
- Rich set of built-in generators
- Supports custom generators for domain models

#### Implementation Approach

Each correctness property maps to a single property-based test with the following structure:

```javascript
import fc from 'fast-check';

describe('Property Tests', () => {
  test('Property 1: Storage Round-Trip Preservation', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string(),
          companyName: fc.string({ minLength: 1, maxLength: 100 }),
          position: fc.string({ minLength: 1, maxLength: 100 }),
          status: fc.constantFrom('待投递', '已投递', '简历筛选中', '待面试', 
                                  '面试中', '已通过', '已拒绝', '已放弃'),
          createTime: fc.nat(),
          updateTime: fc.nat()
        }),
        (jobData) => {
          // Test: Feature: job-tracker-miniapp, Property 1
          StorageService.save('testJob', jobData);
          const retrieved = StorageService.get('testJob');
          
          expect(retrieved).toEqual(jobData);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

#### Custom Generators

Define custom generators for domain models:

```javascript
const Arbitraries = {
  checkIn: () => fc.record({
    id: fc.string().map(s => `checkin_${s}`),
    date: fc.date().map(d => d.toISOString().split('T')[0]),
    summary: fc.option(fc.string({ maxLength: 500 }), { nil: '' }),
    applyCount: fc.nat({ max: 50 }),
    interviewCount: fc.nat({ max: 20 }),
    createTime: fc.nat()
  }),
  
  job: () => fc.record({
    id: fc.string().map(s => `job_${s}`),
    companyName: fc.string({ minLength: 1, maxLength: 100 }),
    position: fc.string({ minLength: 1, maxLength: 100 }),
    type: fc.constantFrom('实习', '秋招', '春招', '社招'),
    location: fc.option(fc.string({ maxLength: 100 })),
    salary: fc.option(fc.string({ maxLength: 50 })),
    applyDate: fc.option(fc.date().map(d => d.toISOString().split('T')[0])),
    channel: fc.constantFrom('官网', '内推', '招聘网站', '其他'),
    description: fc.option(fc.string({ maxLength: 1000 })),
    status: fc.constantFrom('待投递', '已投递', '简历筛选中', '待面试',
                            '面试中', '已通过', '已拒绝', '已放弃'),
    priority: fc.constantFrom('高', '中', '低'),
    notes: fc.option(fc.string({ maxLength: 500 })),
    createTime: fc.nat(),
    updateTime: fc.nat()
  }),
  
  interview: (existingJobIds) => fc.record({
    id: fc.string().map(s => `interview_${s}`),
    jobId: fc.constantFrom(...existingJobIds),
    interviewDate: fc.date().map(d => 
      `${d.toISOString().split('T')[0]} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
    ),
    round: fc.constantFrom('一面', '二面', '三面', '终面', 'HR面'),
    format: fc.constantFrom('线上', '线下'),
    interviewer: fc.option(fc.string({ maxLength: 100 })),
    questions: fc.array(fc.string({ maxLength: 500 }), { maxLength: 20 }),
    selfEvaluation: fc.option(fc.string({ maxLength: 1000 })),
    result: fc.constantFrom('待定', '通过', '未通过'),
    improvement: fc.option(fc.string({ maxLength: 500 })),
    notes: fc.option(fc.string({ maxLength: 500 })),
    createTime: fc.nat()
  }),
  
  note: () => fc.record({
    id: fc.string().map(s => `note_${s}`),
    category: fc.constantFrom('个人信息', '面试题', '面试经验', '求职技巧', '自我介绍'),
    title: fc.string({ minLength: 1, maxLength: 200 }),
    content: fc.string({ minLength: 1, maxLength: 5000 }),
    createTime: fc.nat(),
    updateTime: fc.nat()
  })
};
```

#### Property Test Coverage

Each of the 28 correctness properties SHALL have a corresponding property-based test:

- Properties 1-28: See Correctness Properties section
- Each test tagged with: `// Feature: job-tracker-miniapp, Property N: [description]`
- Minimum 100 iterations per test
- Tests run on every commit via CI/CD

### Unit Testing (Example-Based)

Unit tests cover specific scenarios, edge cases, and UI interactions that are not suitable for property-based testing.

#### Test Coverage Areas

**1. Specific Business Logic Examples**
- Default values when creating records
- Empty state handling
- Initial app state

**2. Edge Cases**
- Zero items in lists
- Maximum storage capacity scenarios
- Date boundary cases (leap years, month transitions)
- Empty strings vs null vs undefined

**3. UI Interactions**
- Tab navigation
- Modal dialogs (confirmation on delete)
- Theme switching
- Empty state displays

**4. Integration Points**
- Mock wx.setStorageSync / wx.getStorageSync
- Mock wx.requestSubscribeMessage
- Mock date/time functions for deterministic tests

#### Example Unit Tests

```javascript
describe('CheckInService', () => {
  test('should prevent duplicate check-in on same day', () => {
    const today = '2024-01-15';
    CheckInService.createCheckIn({
      date: today,
      summary: 'First check-in',
      applyCount: 5,
      interviewCount: 2
    });
    
    const result = CheckInService.createCheckIn({
      date: today,
      summary: 'Duplicate attempt',
      applyCount: 3,
      interviewCount: 1
    });
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('已经打卡');
  });
  
  test('should return 0 continuous days when no check-ins exist', () => {
    const days = CheckInService.getContinuousCheckInDays();
    expect(days).toBe(0);
  });
  
  test('should handle leap year dates correctly', () => {
    const leapYearDate = '2024-02-29';
    const result = CheckInService.createCheckIn({
      date: leapYearDate,
      summary: 'Leap year test',
      applyCount: 1,
      interviewCount: 0
    });
    
    expect(result.success).toBe(true);
    expect(result.data.date).toBe(leapYearDate);
  });
});

describe('StatisticsService', () => {
  test('should return 0 pass rate when no interviews exist', () => {
    StorageService.save('jobs', []);
    const passRate = StatisticsService.getInterviewPassRate();
    expect(passRate).toBe(0);
  });
  
  test('should calculate pass rate correctly with mixed results', () => {
    const jobs = [
      { id: '1', status: '已通过' },
      { id: '2', status: '面试中' },
      { id: '3', status: '已拒绝' },
      { id: '4', status: '已通过' }
    ];
    StorageService.save('jobs', jobs);
    
    // 2 passed out of 4 that got interviews = 50%
    const passRate = StatisticsService.getInterviewPassRate();
    expect(passRate).toBe(50);
  });
});

describe('UI Navigation', () => {
  test('should show 4 tabs in bottom navigation', () => {
    const tabs = NavigationConfig.tabs;
    expect(tabs).toHaveLength(4);
    expect(tabs.map(t => t.name)).toEqual(['首页', '岗位', '面试', '我的']);
  });
  
  test('should display empty state when no jobs exist', () => {
    const { getByText } = render(<JobList jobs={[]} />);
    expect(getByText(/暂无岗位/)).toBeInTheDocument();
  });
});
```

### Integration Testing

Integration tests verify the interaction between multiple services and external dependencies.

```javascript
describe('Integration: Job and Interview Management', () => {
  beforeEach(() => {
    // Clear storage before each test
    StorageService.clear();
  });
  
  test('should cascade delete interviews when job is deleted', () => {
    // Create a job
    const job = JobService.createJob({
      companyName: 'Tech Corp',
      position: 'Software Engineer',
      status: '已投递'
    });
    
    // Create interviews for this job
    InterviewService.createInterview({
      jobId: job.id,
      interviewDate: '2024-01-20 14:00',
      round: '一面'
    });
    
    InterviewService.createInterview({
      jobId: job.id,
      interviewDate: '2024-01-25 10:00',
      round: '二面'
    });
    
    // Verify interviews exist
    const interviewsBefore = InterviewService.getInterviewsByJobId(job.id);
    expect(interviewsBefore).toHaveLength(2);
    
    // Delete the job
    JobService.deleteJob(job.id);
    
    // Verify interviews are also deleted
    const interviewsAfter = InterviewService.getInterviewsByJobId(job.id);
    expect(interviewsAfter).toHaveLength(0);
  });
  
  test('should prevent creating interview for non-existent job', () => {
    const result = InterviewService.createInterview({
      jobId: 'non-existent-id',
      interviewDate: '2024-01-20 14:00',
      round: '一面'
    });
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('岗位不存在');
  });
});

describe('Integration: Storage Service', () => {
  test('should handle storage quota exceeded error', () => {
    // Mock storage to throw quota exceeded error
    const mockSetStorage = jest.spyOn(wx, 'setStorageSync')
      .mockImplementation(() => {
        throw new Error('setStorageSync:fail exceed max storage size');
      });
    
    const result = StorageService.save('testKey', { large: 'data' });
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('存储空间不足');
    
    mockSetStorage.mockRestore();
  });
});
```

### Mock Strategy

For testing in isolation, mock external dependencies:

```javascript
// __mocks__/wx.js
const storage = new Map();

const wx = {
  setStorageSync(key, data) {
    storage.set(key, JSON.parse(JSON.stringify(data)));
  },
  
  getStorageSync(key) {
    return storage.get(key);
  },
  
  removeStorageSync(key) {
    storage.delete(key);
  },
  
  clearStorageSync() {
    storage.clear();
  },
  
  getStorageInfoSync() {
    return {
      keys: Array.from(storage.keys()),
      currentSize: 100, // KB
      limitSize: 10240  // KB
    };
  },
  
  showToast: jest.fn(),
  showModal: jest.fn(),
  requestSubscribeMessage: jest.fn()
};

module.exports = wx;
```

### Test Organization

```
tests/
├── unit/
│   ├── services/
│   │   ├── CheckInService.test.js
│   │   ├── JobService.test.js
│   │   ├── InterviewService.test.js
│   │   ├── NoteService.test.js
│   │   ├── StatisticsService.test.js
│   │   ├── ValidationService.test.js
│   │   └── NotificationService.test.js
│   ├── utils/
│   │   ├── DateUtils.test.js
│   │   └── IdGenerator.test.js
│   └── components/
│       ├── StatusTag.test.js
│       └── Calendar.test.js
├── property/
│   ├── storage.property.test.js
│   ├── crud.property.test.js
│   ├── filtering.property.test.js
│   ├── sorting.property.test.js
│   ├── statistics.property.test.js
│   └── validation.property.test.js
├── integration/
│   ├── job-interview.integration.test.js
│   ├── data-export-import.integration.test.js
│   └── storage.integration.test.js
└── __mocks__/
    └── wx.js
```

### Test Execution

**Local Development**:
```bash
npm test              # Run all tests
npm test:unit         # Unit tests only
npm test:property     # Property tests only
npm test:integration  # Integration tests only
npm test:coverage     # Generate coverage report
```

**CI/CD Pipeline**:
- Run on every commit to feature branches
- Run full test suite including property tests (100 iterations each)
- Enforce minimum 80% code coverage
- Block merge if tests fail

### Performance Testing

While not part of functional correctness, performance tests ensure the app meets non-functional requirements:

```javascript
describe('Performance', () => {
  test('should load 1000 jobs in under 2 seconds', () => {
    const jobs = Array.from({ length: 1000 }, (_, i) => ({
      id: `job_${i}`,
      companyName: `Company ${i}`,
      position: `Position ${i}`,
      status: '已投递',
      createTime: Date.now()
    }));
    
    StorageService.save('jobs', jobs);
    
    const start = Date.now();
    const loaded = JobService.getAllJobs();
    const duration = Date.now() - start;
    
    expect(loaded).toHaveLength(1000);
    expect(duration).toBeLessThan(2000);
  });
  
  test('should filter 1000 jobs with no noticeable lag', () => {
    const jobs = Array.from({ length: 1000 }, (_, i) => ({
      id: `job_${i}`,
      companyName: `Company ${i}`,
      position: `Position ${i}`,
      status: i % 3 === 0 ? '已通过' : '已投递',
      createTime: Date.now()
    }));
    
    StorageService.save('jobs', jobs);
    
    const start = Date.now();
    const filtered = JobService.getAllJobs({ status: '已通过' });
    const duration = Date.now() - start;
    
    expect(duration).toBeLessThan(500); // Under 500ms
  });
});
```

### Test Data Generators

Utility functions for generating test data:

```javascript
// tests/utils/generators.js
export const TestDataGenerator = {
  randomDate(start = new Date(2024, 0, 1), end = new Date()) {
    return new Date(start.getTime() + 
      Math.random() * (end.getTime() - start.getTime()));
  },
  
  randomJob(overrides = {}) {
    return {
      id: `job_${Date.now()}_${Math.random()}`,
      companyName: `Company ${Math.floor(Math.random() * 1000)}`,
      position: `Position ${Math.floor(Math.random() * 100)}`,
      type: ['实习', '秋招', '春招', '社招'][Math.floor(Math.random() * 4)],
      status: ['待投递', '已投递', '已通过'][Math.floor(Math.random() * 3)],
      createTime: Date.now(),
      updateTime: Date.now(),
      ...overrides
    };
  },
  
  randomInterview(jobId, overrides = {}) {
    return {
      id: `interview_${Date.now()}_${Math.random()}`,
      jobId,
      interviewDate: this.randomDate().toISOString(),
      round: ['一面', '二面', '三面'][Math.floor(Math.random() * 3)],
      format: ['线上', '线下'][Math.floor(Math.random() * 2)],
      result: ['待定', '通过', '未通过'][Math.floor(Math.random() * 3)],
      createTime: Date.now(),
      ...overrides
    };
  }
};
```

### Continuous Testing

- Tests run automatically on pre-commit hooks
- Property tests ensure correctness across wide input space
- Unit tests catch regressions in specific scenarios
- Integration tests verify component interactions
- Performance tests ensure scalability requirements are met

**Test Success Criteria**:
- All unit tests pass (100%)
- All property tests pass with 100 iterations each
- Code coverage ≥ 80%
- No critical performance regressions
- All integration tests pass
