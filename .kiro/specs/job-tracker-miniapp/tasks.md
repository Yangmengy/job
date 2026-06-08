# Implementation Plan: 求职打卡小程序

## Overview

本实现计划基于微信小程序原生开发框架，采用单机架构（本地存储），按照分层架构设计实现求职打卡功能。实现顺序遵循从底层到上层的原则：数据层 → 服务层 → 组件层 → 页面层，确保每个层级都有坚实的基础。

**技术栈**: 
- 微信小程序原生开发 (WXML, WXSS, JavaScript)
- 数据存储: wx.storage API
- 图表可视化: echarts-for-weixin

**实现策略**:
1. 先搭建项目结构和核心服务层
2. 实现数据模型和存储服务
3. 构建业务逻辑服务（Job、Interview、CheckIn等）
4. 开发可复用组件
5. 实现主要页面功能
6. 集成数据统计和可视化
7. 添加提醒和导入导出功能

## Tasks

- [ ] 1. 搭建项目结构和核心基础设施
  - 创建微信小程序项目结构（pages、components、services、utils目录）
  - 配置app.json（定义4个Tab页面：首页、岗位、面试、我的）
  - 配置app.wxss（全局样式、主题变量）
  - 定义全局常量（STORAGE_KEYS、状态枚举、分类枚举等）
  - 创建utils/idGenerator.js（生成唯一ID的工具函数）
  - 创建utils/dateUtils.js（日期格式化和处理工具）
  - _Requirements: 9.1, 9.2_

- [ ] 2. 实现数据存储服务 (StorageService)
  - [ ] 2.1 实现StorageService基础CRUD方法
    - 实现save()方法，封装wx.setStorageSync并添加错误处理
    - 实现get()方法，封装wx.getStorageSync并支持默认值
    - 实现remove()方法，封装wx.removeStorageSync
    - 实现clear()方法，封装wx.clearStorageSync
    - 实现getStorageInfo()方法，获取存储空间使用情况
    - _Requirements: 8.1, 8.2_

  - [ ]* 2.2 Write property test for StorageService
    - **Property 1: Storage Round-Trip Preservation**
    - **Validates: Requirements 1.3, 2.4, 3.3, 5.3, 8.1, 11.5**

- [ ] 3. 实现数据验证服务 (ValidationService)
  - [ ] 3.1 实现ValidationService核心验证方法
    - 实现validateRequiredFields()方法，检查必填字段
    - 实现validateJob()方法，验证岗位数据（公司名称、岗位名称、状态枚举）
    - 实现validateInterview()方法，验证面试数据（jobId、面试时间格式、轮次枚举）
    - 实现validateCheckIn()方法，验证打卡数据（日期格式、数量字段）
    - 实现validateNote()方法，验证笔记数据（分类枚举、标题、内容）
    - _Requirements: 2.1, 3.1, 8.6_

  - [ ]* 3.2 Write property test for required field validation
    - **Property 3: Required Field Validation**
    - **Validates: Requirements 2.1, 3.1, 8.6**

- [ ] 4. 实现CheckInService（打卡管理服务）
  - [ ] 4.1 实现CheckInService基础功能
    - 实现createCheckIn()方法，创建打卡记录（生成ID、验证日期唯一性）
    - 实现hasTodayCheckIn()方法，检查今日是否已打卡
    - 实现getAllCheckIns()方法，从storage获取所有打卡记录
    - 实现getContinuousCheckInDays()方法，计算连续打卡天数
    - 实现getCheckInCalendar()方法，按月获取打卡日历数据
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 4.2 Write property test for check-in date uniqueness
    - **Property 9: Check-In Date Uniqueness**
    - **Validates: Requirement 1.6**

  - [ ]* 4.3 Write property test for continuous check-in calculation
    - **Property 10: Continuous Check-In Calculation**
    - **Validates: Requirement 1.5**

  - [ ]* 4.4 Write property test for calendar date coverage
    - **Property 25: Calendar Date Coverage**
    - **Validates: Requirement 1.4**

- [ ] 5. 实现JobService（岗位管理服务）
  - [ ] 5.1 实现JobService核心CRUD功能
    - 实现createJob()方法，创建岗位（生成ID、数据验证、设置createTime/updateTime）
    - 实现updateJob()方法，更新岗位（验证存在性、更新updateTime）
    - 实现deleteJob()方法，删除岗位（级联删除关联的面试记录）
    - 实现getJobById()方法，根据ID获取岗位
    - 实现getAllJobs()方法，获取所有岗位（支持筛选条件）
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [ ] 5.2 实现JobService搜索和筛选功能
    - 实现searchJobs()方法，按公司名称或岗位名称搜索（不区分大小写）
    - 在getAllJobs()中实现按status筛选（支持多状态筛选）
    - 在getAllJobs()中实现排序功能（按时间、优先级）
    - _Requirements: 2.5, 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 5.3 Write property test for unique ID generation
    - **Property 2: Unique ID Generation**
    - **Validates: Requirement 8.5**

  - [ ]* 5.4 Write property test for status filter correctness
    - **Property 6: Status Filter Correctness**
    - **Validates: Requirements 2.5, 10.1, 10.2**

  - [ ]* 5.5 Write property test for search keyword matching
    - **Property 7: Search Keyword Matching**
    - **Validates: Requirements 10.3, 10.4**

  - [ ]* 5.6 Write property test for update operation correctness
    - **Property 27: Update Operation Correctness**
    - **Validates: Requirements 2.6, 3.5, 5.5**

  - [ ]* 5.7 Write property test for delete operation completeness
    - **Property 28: Delete Operation Completeness**
    - **Validates: Requirements 2.6, 3.5, 5.5**

- [ ] 6. 实现InterviewService（面试记录管理服务）
  - [ ] 6.1 实现InterviewService核心CRUD功能
    - 实现createInterview()方法，创建面试记录（验证jobId存在、生成ID）
    - 实现updateInterview()方法，更新面试记录
    - 实现deleteInterview()方法，删除面试记录
    - 实现getAllInterviews()方法，获取所有面试记录
    - 实现getInterviewsByJobId()方法，获取指定岗位的所有面试记录
    - 实现getUpcomingInterviews()方法，获取24小时内的即将到来的面试
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ]* 6.2 Write property test for foreign key integrity
    - **Property 4: Foreign Key Integrity**
    - **Validates: Requirements 3.1, 12.2, 12.6**

  - [ ]* 6.3 Write property test for cascading delete
    - **Property 5: Cascading Delete**
    - **Validates: Requirement 12.3**

  - [ ]* 6.4 Write property test for associated interview retrieval
    - **Property 21: Associated Interview Retrieval**
    - **Validates: Requirements 12.1, 12.5**

  - [ ]* 6.5 Write property test for upcoming interview identification
    - **Property 16: Upcoming Interview Identification**
    - **Validates: Requirement 6.2**

  - [ ]* 6.6 Write property test for temporal ordering
    - **Property 8: Temporal Ordering**
    - **Validates: Requirements 3.4, 5.7, 10.5**

- [ ] 7. 实现NoteService（笔记资料管理服务）
  - [ ] 7.1 实现NoteService核心功能
    - 实现createNote()方法，创建笔记（生成ID、验证分类和必填字段）
    - 实现updateNote()方法，更新笔记（更新updateTime）
    - 实现deleteNote()方法，删除笔记
    - 实现getAllNotes()方法，获取所有笔记（支持按分类筛选）
    - 实现getNoteById()方法，根据ID获取笔记详情
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 7.2 Write property test for category filter correctness
    - **Property 17: Category Filter Correctness**
    - **Validates: Requirement 5.4**

- [ ] 8. 实现StatisticsService（数据统计服务）
  - [ ] 8.1 实现统计计算方法
    - 实现getTotalApplications()方法，计算总投递数量（status不为"待投递"的数量）
    - 实现getInterviewCount()方法，计算获得面试数量（status为待面试/面试中/已通过）
    - 实现getInterviewPassRate()方法，计算面试通过率（已通过/获得面试）
    - 实现getStatusDistribution()方法，获取各状态分布统计
    - 实现getApplicationTrend()方法，获取投递趋势数据（按周或月）
    - 实现getChannelEffectiveness()方法，获取投递渠道效果分析
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

  - [ ]* 8.2 Write property test for application count statistics
    - **Property 11: Application Count Statistics**
    - **Validates: Requirement 4.1**

  - [ ]* 8.3 Write property test for interview opportunity count
    - **Property 12: Interview Opportunity Count**
    - **Validates: Requirement 4.2**

  - [ ]* 8.4 Write property test for interview pass rate calculation
    - **Property 13: Interview Pass Rate Calculation**
    - **Validates: Requirement 4.3**

  - [ ]* 8.5 Write property test for status distribution completeness
    - **Property 14: Status Distribution Completeness**
    - **Validates: Requirement 4.4**

  - [ ]* 8.6 Write property test for channel effectiveness calculation
    - **Property 15: Channel Effectiveness Calculation**
    - **Validates: Requirement 4.7**

  - [ ]* 8.7 Write property test for status count accuracy
    - **Property 24: Status Count Accuracy**
    - **Validates: Requirement 10.7**

- [ ] 9. Checkpoint - 确保所有服务层测试通过
  - 确保所有服务层功能正常工作，询问用户是否遇到问题。

- [ ] 10. 实现设置管理服务 (SettingsService)
  - [ ] 10.1 实现SettingsService功能
    - 实现getSettings()方法，获取用户设置（使用默认值）
    - 实现updateSettings()方法，更新设置并持久化
    - 实现restoreDefaults()方法，恢复默认设置
    - 定义默认设置对象（打卡提醒时间、面试提醒、主题等）
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [ ]* 10.2 Write property test for settings persistence
    - **Property 23: Settings Persistence**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.5**

- [ ] 11. 实现数据导入导出服务 (DataExportService)
  - [ ] 11.1 实现导入导出功能
    - 实现exportData()方法，导出所有数据为JSON格式
    - 实现importData()方法，从JSON导入数据（验证格式和完整性）
    - 实现validateImportData()方法，验证导入数据格式
    - 添加错误处理和数据完整性检查
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 11.2 Write property test for data export completeness
    - **Property 18: Data Export Completeness**
    - **Validates: Requirement 7.1**

  - [ ]* 11.3 Write property test for data import round-trip
    - **Property 19: Data Import Round-Trip**
    - **Validates: Requirements 7.1, 7.3**

  - [ ]* 11.4 Write property test for invalid import rejection
    - **Property 20: Invalid Import Rejection**
    - **Validates: Requirement 7.4**

- [ ] 12. 实现NotificationService（提醒功能服务）
  - [ ] 12.1 实现提醒功能
    - 实现requestSubscribe()方法，请求订阅消息授权
    - 实现checkAndSendInterviewReminders()方法，检查并发送面试提醒
    - 实现setCheckInReminder()方法，设置打卡提醒
    - 实现cancelReminder()方法，取消提醒
    - 集成微信小程序订阅消息API (wx.requestSubscribeMessage)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 13. 创建可复用UI组件
  - [ ] 13.1 实现状态标签组件 (components/status-tag)
    - 创建组件文件（status-tag.wxml, status-tag.wxss, status-tag.js）
    - 实现根据status显示不同颜色和文字的标签
    - 支持8种岗位状态的视觉区分
    - _Requirements: 2.2, 2.5_

  - [ ] 13.2 实现日历组件 (components/calendar)
    - 创建日历组件文件
    - 实现月历视图，展示打卡日期标记
    - 支持月份切换功能
    - 高亮显示已打卡日期
    - _Requirements: 1.4_

  - [ ] 13.3 实现列表项组件 (components/list-item)
    - 创建通用列表项组件
    - 支持标题、副标题、右侧操作按钮
    - 支持自定义样式和点击事件
    - 用于岗位列表、面试列表、笔记列表

  - [ ] 13.4 实现筛选器组件 (components/filter)
    - 创建多选筛选器组件
    - 支持显示每个选项的数量
    - 支持多选和单选模式
    - _Requirements: 10.1, 10.2, 10.7_

- [ ] 14. 实现首页 (pages/home)
  - [ ] 14.1 创建首页布局和打卡功能
    - 创建home.wxml、home.wxss、home.js、home.json
    - 实现打卡按钮和打卡表单（今日总结、投递数量、面试数量）
    - 实现打卡状态检查（今日已打卡则禁用按钮）
    - 显示连续打卡天数和总打卡天数
    - _Requirements: 1.1, 1.2, 1.5, 1.6_

  - [ ] 14.2 实现首页数据概览卡片
    - 创建数据概览卡片（总投递数、获得面试数、面试通过率）
    - 调用StatisticsService获取统计数据
    - 实现空状态提示（无数据时）
    - _Requirements: 4.1, 4.2, 4.3, 4.8, 9.3_

  - [ ] 14.3 实现首页快捷入口
    - 添加"添加岗位"快捷按钮，跳转到岗位编辑页
    - 添加"添加面试"快捷按钮，跳转到面试编辑页
    - _Requirements: 9.3_

- [ ] 15. 实现岗位管理页 (pages/jobs)
  - [ ] 15.1 创建岗位列表页面
    - 创建jobs.wxml、jobs.wxss、jobs.js、jobs.json
    - 实现岗位列表展示（使用list-item组件）
    - 实现下拉刷新和上拉加载更多（如果数据量大）
    - 实现空状态提示
    - _Requirements: 2.5, 9.4_

  - [ ] 15.2 实现岗位搜索和筛选功能
    - 添加搜索框，实时搜索公司名称和岗位名称
    - 集成筛选器组件，支持按status筛选
    - 实现排序功能（按时间、优先级）
    - 显示筛选结果数量
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

  - [ ] 15.3 实现添加岗位按钮
    - 添加浮动"添加岗位"按钮
    - 点击跳转到岗位编辑页（新建模式）
    - _Requirements: 2.1, 9.4_

- [ ] 16. 实现岗位详情页 (pages/job-detail)
  - [ ] 16.1 创建岗位详情页面
    - 创建job-detail.wxml、job-detail.wxss、job-detail.js、job-detail.json
    - 展示岗位完整信息（公司、岗位、类型、地点、薪资、状态、优先级等）
    - 使用status-tag组件展示状态
    - _Requirements: 2.7, 9.4_

  - [ ] 16.2 显示关联的面试记录列表
    - 调用InterviewService.getInterviewsByJobId()获取关联面试
    - 展示面试列表（时间、轮次、结果）
    - 点击跳转到面试详情页
    - _Requirements: 12.1, 12.5_

  - [ ] 16.3 实现编辑和删除操作
    - 添加编辑按钮，跳转到岗位编辑页（编辑模式）
    - 添加删除按钮，显示二次确认对话框
    - 删除时级联删除关联的面试记录
    - _Requirements: 2.6, 8.4, 12.3_

  - [ ] 16.4 实现添加面试按钮
    - 添加"添加面试"按钮，跳转到面试编辑页
    - 自动关联当前岗位ID到面试记录
    - _Requirements: 12.4_

  - [ ]* 16.5 Write property test for auto-association on creation
    - **Property 22: Auto-Association on Creation**
    - **Validates: Requirement 12.4**

- [ ] 17. 实现岗位编辑页 (pages/job-edit)
  - [ ] 17.1 创建岗位编辑页面
    - 创建job-edit.wxml、job-edit.wxss、job-edit.js、job-edit.json
    - 实现表单（公司名称、岗位名称、类型、地点、薪资、投递时间、渠道、描述、状态、优先级、备注）
    - 支持新建和编辑两种模式
    - 实现表单验证和错误提示
    - _Requirements: 2.1, 2.2, 2.3, 2.6, 2.8_

  - [ ] 17.2 实现保存功能
    - 调用ValidationService验证数据
    - 调用JobService.createJob()或updateJob()保存
    - 保存成功后返回上一页并刷新数据
    - _Requirements: 2.1, 2.6, 8.6_

- [ ] 18. 实现面试记录页 (pages/interviews)
  - [ ] 18.1 创建面试列表页面
    - 创建interviews.wxml、interviews.wxss、interviews.js、interviews.json
    - 实现面试列表展示（按时间倒序）
    - 显示面试时间、公司名称、岗位名称、轮次、结果
    - 实现空状态提示
    - _Requirements: 3.4, 9.5_

  - [ ] 18.2 显示关联的岗位信息
    - 在列表项中显示关联岗位的公司名称和岗位名称
    - 点击跳转到面试详情页
    - _Requirements: 12.5_

  - [ ] 18.3 实现添加面试按钮
    - 添加浮动"添加面试"按钮
    - 点击跳转到面试编辑页（新建模式）
    - _Requirements: 3.1, 9.5_

- [ ] 19. 实现面试详情页 (pages/interview-detail)
  - [ ] 19.1 创建面试详情页面
    - 创建interview-detail.wxml、interview-detail.wxss、interview-detail.js、interview-detail.json
    - 展示面试完整信息（时间、轮次、形式、面试官、问题列表、自评、结果、改进点、备注）
    - 显示关联的岗位信息（公司、岗位）
    - 处理jobId不存在的异常情况
    - _Requirements: 3.6, 12.5, 12.6_

  - [ ] 19.2 实现编辑和删除操作
    - 添加编辑按钮，跳转到面试编辑页（编辑模式）
    - 添加删除按钮，显示二次确认对话框
    - _Requirements: 3.5, 8.4_

- [ ] 20. 实现面试编辑页 (pages/interview-edit)
  - [ ] 20.1 创建面试编辑页面
    - 创建interview-edit.wxml、interview-edit.wxss、interview-edit.js、interview-edit.json
    - 实现表单（选择岗位、面试时间、轮次、形式、面试官、问题列表、自评、结果、改进点、备注）
    - 实现岗位选择器（从JobService获取岗位列表）
    - 支持新建和编辑两种模式
    - 实现表单验证和错误提示
    - _Requirements: 3.1, 3.2, 3.5, 3.7, 3.8_

  - [ ] 20.2 实现面试题目数组输入
    - 支持动态添加和删除面试题目
    - 将题目列表存储为数组格式
    - _Requirements: 3.8_

  - [ ] 20.3 实现保存功能
    - 调用ValidationService验证数据（包括jobId外键检查）
    - 调用InterviewService.createInterview()或updateInterview()保存
    - 保存成功后返回上一页并刷新数据
    - _Requirements: 3.1, 3.5, 8.6_

- [ ] 21. Checkpoint - 确保核心页面功能正常
  - 确保首页、岗位、面试页面功能正常，询问用户是否遇到问题。

- [ ] 22. 实现个人中心页 (pages/profile)
  - [ ] 22.1 创建个人中心页面
    - 创建profile.wxml、profile.wxss、profile.js、profile.json
    - 实现功能入口列表（数据统计、资料库、数据管理、设置）
    - 显示用户基本信息（可选）
    - _Requirements: 9.6_

  - [ ] 22.2 实现页面跳转
    - 点击"数据统计"跳转到统计页面
    - 点击"资料库"跳转到笔记列表页
    - 点击"数据管理"跳转到数据管理页
    - 点击"设置"跳转到设置页
    - _Requirements: 9.6_

- [ ] 23. 实现数据统计页 (pages/statistics)
  - [ ] 23.1 创建数据统计页面基础结构
    - 创建statistics.wxml、statistics.wxss、statistics.js、statistics.json
    - 调用StatisticsService获取所有统计数据
    - 显示关键指标卡片（总投递、获得面试、通过率、连续打卡天数）
    - _Requirements: 4.1, 4.2, 4.3, 4.6_

  - [ ] 23.2 集成ECharts图表组件
    - 安装echarts-for-weixin组件库
    - 创建ec-canvas组件实例
    - 配置图表容器和基础样式
    - _Requirements: 4.4, 4.5_

  - [ ] 23.3 实现状态分布饼图
    - 使用ECharts实现饼图展示各状态分布
    - 配置图表颜色和标签
    - 实现图表交互（点击显示详情）
    - _Requirements: 4.4_

  - [ ] 23.4 实现投递趋势折线图
    - 使用ECharts实现折线图展示投递趋势
    - 支持按周或月切换
    - 配置X轴（时间）和Y轴（数量）
    - _Requirements: 4.5_

  - [ ] 23.5 实现投递渠道效果分析
    - 展示各渠道的投递数量和面试转化率
    - 使用柱状图或表格形式展示
    - _Requirements: 4.7_

- [ ] 24. 实现笔记资料库页 (pages/notes)
  - [ ] 24.1 创建笔记列表页面
    - 创建notes.wxml、notes.wxss、notes.js、notes.json
    - 实现笔记列表展示（使用list-item组件）
    - 按创建时间倒序排列
    - 实现空状态提示
    - _Requirements: 5.4, 5.7_

  - [ ] 24.2 实现分类筛选功能
    - 添加分类筛选器（个人信息、面试题、面试经验、求职技巧、自我介绍）
    - 调用NoteService.getAllNotes()按分类筛选
    - _Requirements: 5.2, 5.4_

  - [ ] 24.3 实现添加笔记按钮
    - 添加浮动"添加笔记"按钮
    - 点击跳转到笔记编辑页（新建模式）
    - _Requirements: 5.1_

- [ ] 25. 实现笔记详情页 (pages/note-detail)
  - [ ] 25.1 创建笔记详情页面
    - 创建note-detail.wxml、note-detail.wxss、note-detail.js、note-detail.json
    - 展示笔记完整内容（分类、标题、内容、创建时间）
    - 实现编辑和删除操作
    - _Requirements: 5.5, 5.6_

- [ ] 26. 实现笔记编辑页 (pages/note-edit)
  - [ ] 26.1 创建笔记编辑页面
    - 创建note-edit.wxml、note-edit.wxss、note-edit.js、note-edit.json
    - 实现表单（分类选择、标题、内容）
    - 支持新建和编辑两种模式
    - 实现表单验证和错误提示
    - _Requirements: 5.1, 5.2, 5.5_

  - [ ] 26.2 实现保存功能
    - 调用ValidationService验证数据
    - 调用NoteService.createNote()或updateNote()保存
    - 保存成功后返回上一页并刷新数据
    - _Requirements: 5.1, 5.5_

- [ ] 27. 实现数据管理页 (pages/data-management)
  - [ ] 27.1 创建数据管理页面
    - 创建data-management.wxml、data-management.wxss、data-management.js、data-management.json
    - 显示存储空间使用情况
    - 实现导出数据按钮
    - 实现导入数据按钮
    - 实现清空数据按钮（显示二次确认）
    - _Requirements: 7.1, 7.2, 7.3_

  - [ ] 27.2 实现数据导出功能
    - 调用DataExportService.exportData()生成JSON
    - 使用wx.saveFile()保存到本地
    - 提示导出成功
    - _Requirements: 7.1, 7.2_

  - [ ] 27.3 实现数据导入功能
    - 使用wx.chooseMessageFile()选择JSON文件
    - 调用DataExportService.importData()导入数据
    - 验证数据格式，显示错误提示
    - 导入成功后刷新页面数据
    - _Requirements: 7.3, 7.4_

- [ ] 28. 实现设置页 (pages/settings)
  - [ ] 28.1 创建设置页面
    - 创建settings.wxml、settings.wxss、settings.js、settings.json
    - 加载当前设置（调用SettingsService.getSettings()）
    - 显示设置选项列表
    - _Requirements: 11.6_

  - [ ] 28.2 实现打卡提醒设置
    - 添加打卡提醒开关
    - 添加时间选择器（设置提醒时间）
    - 调用NotificationService设置提醒
    - _Requirements: 11.1, 6.1_

  - [ ] 28.3 实现面试提醒设置
    - 添加面试提醒开关
    - 启用时自动检查即将到来的面试
    - _Requirements: 11.2, 6.2_

  - [ ] 28.4 实现主题切换功能
    - 添加主题选择器（简洁模式、商务模式）
    - 切换主题时更新全局样式变量
    - 立即应用新主题
    - _Requirements: 11.3, 11.4_

  - [ ] 28.5 实现设置保存和恢复功能
    - 所有设置更改自动保存到storage
    - 添加"恢复默认设置"按钮
    - _Requirements: 11.5, 11.6, 11.7_

- [ ] 29. 实现提醒功能集成
  - [ ] 29.1 实现订阅消息授权流程
    - 在首次使用提醒功能时请求授权
    - 处理用户拒绝授权的情况
    - 提供重新授权入口
    - _Requirements: 6.3, 6.4_

  - [ ] 29.2 实现打卡提醒定时任务
    - 根据用户设置的时间发送打卡提醒
    - 点击通知跳转到首页打卡功能
    - _Requirements: 6.1, 6.5_

  - [ ] 29.3 实现面试提醒检查机制
    - 在应用启动时检查24小时内的面试
    - 为即将到来的面试发送提醒
    - 点击通知跳转到面试详情页
    - _Requirements: 6.2, 6.5_

- [ ] 30. 实现底部导航栏高亮
  - [ ] 30.1 配置Tab导航
    - 在app.json中配置tabBar（4个Tab）
    - 设置Tab图标（选中和未选中状态）
    - 设置Tab文字和颜色
    - _Requirements: 9.1, 9.7_

  - [ ] 30.2 实现Tab切换逻辑
    - 确保切换Tab时正确跳转到对应页面
    - 高亮显示当前激活的Tab
    - _Requirements: 9.2, 9.7_

- [ ] 31. 实现错误处理和日志记录
  - [ ] 31.1 实现全局错误处理
    - 在app.js中添加全局错误捕获
    - 实现ErrorLogger工具类
    - 所有service方法添加try-catch块
    - 显示用户友好的错误提示
    - _Requirements: 8.2_

  - [ ] 31.2 实现存储空间错误处理
    - 捕获wx.setStorageSync的quota exceeded错误
    - 显示"存储空间不足"提示
    - 提供导出数据和清理数据的建议
    - _Requirements: 8.2_

  - [ ] 31.3 实现数据迁移功能
    - 检查数据结构版本号
    - 实现版本迁移函数（如果需要）
    - 处理迁移失败的情况
    - _Requirements: 8.7_

- [ ] 32. 实现优先级排序功能
  - [ ] 32.1 在JobService中添加优先级排序
    - 实现按优先级排序逻辑（高 > 中 > 低）
    - 在getAllJobs()中支持优先级排序选项
    - _Requirements: 10.5, 2.3_

  - [ ]* 32.2 Write property test for priority sorting order
    - **Property 26: Priority Sorting Order**
    - **Validates: Requirement 10.5**

- [ ] 33. 实现数据关联完整性检查
  - [ ] 33.1 添加数据一致性验证
    - 在应用启动时检查Interview的jobId是否都有效
    - 清理孤立的Interview记录（jobId不存在）
    - 记录数据修复日志
    - _Requirements: 12.6_

- [ ] 34. 优化性能和用户体验
  - [ ] 34.1 实现列表分页加载
    - 在岗位列表、面试列表、笔记列表中实现分页
    - 支持下拉刷新和上拉加载更多
    - 优化大数据量（1000+记录）的渲染性能

  - [ ] 34.2 添加加载状态和骨架屏
    - 在数据加载时显示loading动画
    - 实现骨架屏提升用户体验
    - 优化页面切换动画

  - [ ] 34.3 实现数据缓存策略
    - 缓存常用数据到页面data中
    - 避免频繁读取storage
    - 在数据修改时及时更新缓存

- [ ] 35. Checkpoint - 全功能测试
  - 确保所有页面和功能正常工作，询问用户是否遇到问题。

- [ ] 36. 实现主题样式
  - [ ] 36.1 定义主题样式变量
    - 在app.wxss中定义CSS变量（颜色、字体、间距）
    - 创建简洁模式样式
    - 创建商务模式样式
    - _Requirements: 11.3_

  - [ ] 36.2 实现主题动态切换
    - 实现主题切换函数（更新全局样式类）
    - 在设置页面应用主题选择
    - 确保主题在所有页面生效
    - _Requirements: 11.4_

- [ ] 37. 测试和调试
  - [ ]* 37.1 Setup testing framework
    - 安装Jest测试框架
    - 安装fast-check属性测试库
    - 配置测试环境（mock wx API）
    - 创建测试工具函数和数据生成器

  - [ ]* 37.2 Run all property tests
    - 运行所有28个属性测试（每个100次迭代）
    - 验证所有correctness properties
    - 修复发现的任何失败

  - [ ]* 37.3 Write and run unit tests
    - 为边界情况编写单元测试
    - 测试空状态处理
    - 测试错误处理逻辑
    - 测试UI交互

  - [ ]* 37.4 Run integration tests
    - 测试岗位和面试的级联删除
    - 测试数据导入导出完整性
    - 测试存储服务集成

  - [ ] 37.5 手动测试完整流程
    - 测试打卡流程
    - 测试岗位管理流程（CRUD）
    - 测试面试记录流程（CRUD）
    - 测试数据统计和可视化
    - 测试笔记管理流程
    - 测试设置和主题切换
    - 测试数据导入导出
    - 测试提醒功能

- [ ] 38. 优化和收尾
  - [ ] 38.1 代码审查和重构
    - 检查代码规范和一致性
    - 移除调试代码和console.log
    - 优化重复代码，提取公共函数
    - 添加必要的代码注释

  - [ ] 38.2 性能优化
    - 使用开发者工具分析性能瓶颈
    - 优化图表渲染性能
    - 优化列表渲染性能
    - 减少不必要的setData调用

  - [ ] 38.3 准备发布
    - 更新app.json中的版本号
    - 准备小程序图标和启动页
    - 编写README文档
    - 准备用户使用指南

- [ ] 39. Final Checkpoint - 发布前检查
  - 确保所有功能完整、测试通过、性能良好，询问用户是否准备发布。

## Notes

- 任务标记`*`的为**可选测试任务**，可根据项目进度和需求跳过以加快MVP开发
- 每个任务都明确引用了对应的需求编号（_Requirements: X.Y_），确保需求覆盖的完整性
- 属性测试（Property Tests）验证28个正确性属性，确保系统在各种输入下的正确性
- 单元测试和集成测试用于验证特定场景和边界情况
- Checkpoint任务用于阶段性验证，确保在进入下一阶段前所有功能正常
- 实现顺序遵循分层架构：数据层 → 服务层 → 组件层 → 页面层
- 所有服务层方法都应包含错误处理和数据验证
- 所有删除操作都应显示二次确认对话框
- 所有表单都应在提交前进行数据验证
- 页面间数据传递使用URL参数或全局缓存
- 建议使用微信开发者工具的真机预览功能测试存储和提醒功能

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1"]
    },
    {
      "id": 1,
      "tasks": ["2.1", "3.1"]
    },
    {
      "id": 2,
      "tasks": ["2.2", "3.2", "4.1"]
    },
    {
      "id": 3,
      "tasks": ["4.2", "4.3", "4.4", "5.1"]
    },
    {
      "id": 4,
      "tasks": ["5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "6.1"]
    },
    {
      "id": 5,
      "tasks": ["6.2", "6.3", "6.4", "6.5", "6.6", "7.1"]
    },
    {
      "id": 6,
      "tasks": ["7.2", "8.1"]
    },
    {
      "id": 7,
      "tasks": ["8.2", "8.3", "8.4", "8.5", "8.6", "8.7", "9"]
    },
    {
      "id": 8,
      "tasks": ["10.1", "11.1", "12.1"]
    },
    {
      "id": 9,
      "tasks": ["10.2", "11.2", "11.3", "11.4", "13.1", "13.2", "13.3", "13.4"]
    },
    {
      "id": 10,
      "tasks": ["14.1"]
    },
    {
      "id": 11,
      "tasks": ["14.2", "14.3", "15.1"]
    },
    {
      "id": 12,
      "tasks": ["15.2", "15.3", "16.1"]
    },
    {
      "id": 13,
      "tasks": ["16.2", "16.3", "16.4", "16.5", "17.1"]
    },
    {
      "id": 14,
      "tasks": ["17.2", "18.1"]
    },
    {
      "id": 15,
      "tasks": ["18.2", "18.3", "19.1"]
    },
    {
      "id": 16,
      "tasks": ["19.2", "20.1"]
    },
    {
      "id": 17,
      "tasks": ["20.2", "20.3", "21"]
    },
    {
      "id": 18,
      "tasks": ["22.1", "22.2", "23.1"]
    },
    {
      "id": 19,
      "tasks": ["23.2", "23.3", "23.4", "23.5", "24.1"]
    },
    {
      "id": 20,
      "tasks": ["24.2", "24.3", "25.1"]
    },
    {
      "id": 21,
      "tasks": ["26.1", "26.2", "27.1"]
    },
    {
      "id": 22,
      "tasks": ["27.2", "27.3", "28.1"]
    },
    {
      "id": 23,
      "tasks": ["28.2", "28.3", "28.4", "28.5", "29.1"]
    },
    {
      "id": 24,
      "tasks": ["29.2", "29.3", "30.1"]
    },
    {
      "id": 25,
      "tasks": ["30.2", "31.1"]
    },
    {
      "id": 26,
      "tasks": ["31.2", "31.3", "32.1"]
    },
    {
      "id": 27,
      "tasks": ["32.2", "33.1", "34.1"]
    },
    {
      "id": 28,
      "tasks": ["34.2", "34.3", "35"]
    },
    {
      "id": 29,
      "tasks": ["36.1", "36.2"]
    },
    {
      "id": 30,
      "tasks": ["37.1", "37.2", "37.3", "37.4", "37.5"]
    },
    {
      "id": 31,
      "tasks": ["38.1", "38.2", "38.3"]
    },
    {
      "id": 32,
      "tasks": ["39"]
    }
  ]
}
```
