# Requirements Document

## Introduction

求职打卡小程序是一款面向应届毕业生和求职者的微信小程序，用于记录和管理秋招实习、投递、面试等求职全流程。本应用为单机版，所有数据存储在用户设备本地，无需服务器支持。通过系统化的打卡记录、岗位管理和面试跟踪，帮助用户提升求职效率和成功率。

## Glossary

- **Miniapp**: 微信小程序应用
- **Check_In_System**: 每日打卡记录系统
- **Job_Manager**: 岗位管理系统
- **Interview_Manager**: 面试记录管理系统
- **Local_Storage**: 微信小程序本地存储（wx.Storage API）
- **Statistics_Engine**: 数据统计分析引擎
- **Resource_Library**: 求职资料库系统
- **Notification_Service**: 提醒通知服务
- **Data_Exporter**: 数据导出功能模块
- **Valid_Check_In**: 包含日期字段的打卡记录
- **Valid_Job_Record**: 包含公司名称、岗位名称、投递日期和状态的岗位记录
- **Valid_Interview_Record**: 包含关联岗位ID、面试时间和面试轮次的面试记录
- **User**: 使用小程序的求职者

## Requirements

### Requirement 1: 每日打卡记录

**User Story:** 作为求职者，我希望能够每天打卡并记录求职活动，以便保持求职动力并追踪每日进展。

#### Acceptance Criteria

1. WHEN User点击打卡按钮, THE Check_In_System SHALL 创建一条包含当前日期和时间戳的打卡记录
2. THE Check_In_System SHALL 允许User在打卡时填写今日求职总结（最多500字符）
3. THE Check_In_System SHALL 允许User在打卡时记录今日投递数量（0-100的整数）
4. THE Check_In_System SHALL 允许User在打卡时记录今日面试数量（0-20的整数）
5. WHEN User在同一天尝试第二次打卡, THE Check_In_System SHALL 更新当天已有的打卡记录而不是创建新记录
6. THE Check_In_System SHALL 将打卡记录存储到Local_Storage中
7. THE Check_In_System SHALL 在日历视图中标记所有已打卡的日期
8. THE Check_In_System SHALL 计算并展示连续打卡天数

### Requirement 2: 打卡日历展示

**User Story:** 作为求职者，我希望通过日历查看打卡历史，以便直观了解自己的求职坚持情况。

#### Acceptance Criteria

1. THE Check_In_System SHALL 以月历形式展示打卡记录
2. WHEN User选择某个已打卡日期, THE Check_In_System SHALL 显示该日的打卡详情（总结、投递数、面试数）
3. THE Check_In_System SHALL 用不同颜色标记已打卡日期和未打卡日期
4. THE Check_In_System SHALL 支持User切换月份查看历史打卡记录

### Requirement 3: 岗位信息管理

**User Story:** 作为求职者，我希望记录所有投递的公司和岗位信息，以便系统化管理求职进展。

#### Acceptance Criteria

1. THE Job_Manager SHALL 允许User创建新的岗位记录
2. WHEN User创建岗位记录, THE Job_Manager SHALL 要求输入公司名称（1-100字符）和岗位名称（1-100字符）
3. THE Job_Manager SHALL 允许User为岗位记录选择类型（实习、秋招、春招、社招之一）
4. THE Job_Manager SHALL 允许User输入工作地点（最多50字符）
5. THE Job_Manager SHALL 允许User输入薪资范围（最多30字符）
6. THE Job_Manager SHALL 允许User记录投递时间
7. THE Job_Manager SHALL 允许User选择投递渠道（官网、内推、招聘网站之一）
8. THE Job_Manager SHALL 允许User输入岗位描述（最多2000字符）
9. THE Job_Manager SHALL 允许User输入备注信息（最多500字符）
10. THE Job_Manager SHALL 为每条岗位记录自动生成唯一ID
11. THE Job_Manager SHALL 将岗位记录存储到Local_Storage中
12. THE Job_Manager SHALL 在创建和更新时记录时间戳

### Requirement 4: 岗位状态管理

**User Story:** 作为求职者，我希望追踪每个岗位的进度状态，以便清楚了解各个岗位的求职阶段。

#### Acceptance Criteria

1. THE Job_Manager SHALL 为每条岗位记录维护一个状态字段
2. THE Job_Manager SHALL 支持以下状态：待投递、已投递、简历筛选中、待面试、面试中、已通过、已拒绝、已放弃
3. THE Job_Manager SHALL 允许User更新岗位状态
4. WHEN User创建新岗位记录且未指定状态, THE Job_Manager SHALL 将状态设为"待投递"
5. THE Job_Manager SHALL 在列表视图中用不同颜色标识不同状态
6. THE Job_Manager SHALL 允许User按状态筛选岗位记录

### Requirement 5: 岗位优先级和查询

**User Story:** 作为求职者，我希望标记岗位优先级并快速查找岗位，以便重点跟进重要机会。

#### Acceptance Criteria

1. THE Job_Manager SHALL 允许User为岗位设置优先级（高、中、低之一）
2. WHEN User创建新岗位记录且未指定优先级, THE Job_Manager SHALL 将优先级设为"中"
3. THE Job_Manager SHALL 在列表中显示优先级标识
4. THE Job_Manager SHALL 支持按优先级排序岗位列表
5. THE Job_Manager SHALL 支持按投递时间正序或倒序排序岗位列表
6. THE Job_Manager SHALL 支持按公司名称或岗位名称搜索岗位记录

### Requirement 6: 岗位记录编辑和删除

**User Story:** 作为求职者，我希望能够修改和删除岗位记录，以便纠正错误或移除无效信息。

#### Acceptance Criteria

1. THE Job_Manager SHALL 允许User编辑已有的岗位记录
2. WHEN User保存编辑后的岗位记录, THE Job_Manager SHALL 更新记录的updateTime字段为当前时间戳
3. THE Job_Manager SHALL 允许User删除岗位记录
4. WHEN User删除岗位记录, THE Job_Manager SHALL 要求User确认删除操作
5. WHEN User确认删除岗位记录, THE Job_Manager SHALL 从Local_Storage中移除该记录
6. WHEN User删除岗位记录, THE Job_Manager SHALL 同时删除所有关联的面试记录

### Requirement 7: 面试记录管理

**User Story:** 作为求职者，我希望详细记录每场面试的情况，以便总结经验和准备后续面试。

#### Acceptance Criteria

1. THE Interview_Manager SHALL 允许User创建新的面试记录
2. WHEN User创建面试记录, THE Interview_Manager SHALL 要求User选择关联的岗位记录
3. WHEN User创建面试记录, THE Interview_Manager SHALL 要求User输入面试时间
4. THE Interview_Manager SHALL 允许User选择面试轮次（一面、二面、三面、HR面、终面之一）
5. THE Interview_Manager SHALL 允许User选择面试形式（线上、线下之一）
6. THE Interview_Manager SHALL 允许User输入面试官信息（最多100字符）
7. THE Interview_Manager SHALL 允许User记录多个面试问题（每个问题最多500字符）
8. THE Interview_Manager SHALL 允许User输入面试表现自评（最多1000字符）
9. THE Interview_Manager SHALL 允许User选择面试结果（待通知、已通过、未通过之一）
10. THE Interview_Manager SHALL 允许User输入待改进点（最多500字符）
11. THE Interview_Manager SHALL 允许User输入其他备注（最多500字符）
12. THE Interview_Manager SHALL 为每条面试记录自动生成唯一ID
13. THE Interview_Manager SHALL 将面试记录存储到Local_Storage中

### Requirement 8: 面试记录查询和编辑

**User Story:** 作为求职者，我希望查看和管理面试记录，以便回顾面试经历和准备后续面试。

#### Acceptance Criteria

1. THE Interview_Manager SHALL 按面试时间倒序展示面试记录列表
2. THE Interview_Manager SHALL 在列表中显示关联的公司名称、岗位名称、面试轮次和面试时间
3. THE Interview_Manager SHALL 允许User查看面试记录的完整详情
4. THE Interview_Manager SHALL 允许User编辑已有的面试记录
5. THE Interview_Manager SHALL 允许User删除面试记录
6. WHEN User删除面试记录, THE Interview_Manager SHALL 要求User确认删除操作
7. THE Interview_Manager SHALL 支持按关联岗位筛选面试记录

### Requirement 9: 基础数据统计

**User Story:** 作为求职者，我希望看到求职数据的统计分析，以便了解整体进展和优化求职策略。

#### Acceptance Criteria

1. THE Statistics_Engine SHALL 计算并展示总投递岗位数量
2. THE Statistics_Engine SHALL 计算并展示获得面试机会的岗位数量
3. THE Statistics_Engine SHALL 计算并展示面试通过率（已通过面试数/总面试数×100%）
4. THE Statistics_Engine SHALL 计算并展示获得offer的数量（状态为"已通过"的岗位数）
5. THE Statistics_Engine SHALL 统计各状态岗位的数量分布
6. THE Statistics_Engine SHALL 统计连续打卡天数
7. THE Statistics_Engine SHALL 统计总打卡天数
8. WHEN 没有面试记录, THE Statistics_Engine SHALL 将面试通过率显示为"无数据"而不是0%

### Requirement 10: 数据可视化

**User Story:** 作为求职者，我希望通过图表直观查看求职数据，以便更好地理解求职状况。

#### Acceptance Criteria

1. THE Statistics_Engine SHALL 用饼图展示各状态岗位的分布
2. THE Statistics_Engine SHALL 用柱状图展示各岗位类型（实习、秋招、春招、社招）的投递数量
3. THE Statistics_Engine SHALL 用柱状图展示各投递渠道的投递数量
4. THE Statistics_Engine SHALL 用折线图展示按周统计的投递趋势
5. WHEN 数据为空, THE Statistics_Engine SHALL 显示"暂无数据"提示而不是空白图表

### Requirement 11: 求职资料库

**User Story:** 作为求职者，我希望保存求职相关的资料和笔记，以便随时查阅和准备面试。

#### Acceptance Criteria

1. THE Resource_Library SHALL 允许User创建笔记
2. WHEN User创建笔记, THE Resource_Library SHALL 要求User输入标题（1-100字符）
3. WHEN User创建笔记, THE Resource_Library SHALL 要求User选择分类（个人信息、面试题库、面试经验、求职技巧、自我介绍之一）
4. THE Resource_Library SHALL 允许User输入笔记内容（最多10000字符）
5. THE Resource_Library SHALL 为每条笔记自动生成唯一ID和创建时间戳
6. THE Resource_Library SHALL 将笔记存储到Local_Storage中
7. THE Resource_Library SHALL 按分类展示笔记列表
8. THE Resource_Library SHALL 允许User编辑和删除笔记
9. THE Resource_Library SHALL 支持按标题搜索笔记

### Requirement 12: 打卡提醒

**User Story:** 作为求职者，我希望收到每日打卡提醒，以便保持求职习惯。

#### Acceptance Criteria

1. THE Notification_Service SHALL 允许User启用或禁用每日打卡提醒
2. WHERE 打卡提醒已启用, THE Notification_Service SHALL 允许User设置提醒时间（小时和分钟）
3. WHERE 打卡提醒已启用, WHEN 到达设置的提醒时间且当日尚未打卡, THE Notification_Service SHALL 发送打卡提醒通知
4. THE Notification_Service SHALL 将提醒设置存储到Local_Storage中

### Requirement 13: 面试提醒

**User Story:** 作为求职者，我希望收到面试提醒，以便不错过面试时间。

#### Acceptance Criteria

1. WHERE 面试记录的面试时间在未来, THE Notification_Service SHALL 在面试开始前2小时发送提醒通知
2. THE Notification_Service SHALL 在提醒通知中包含公司名称、岗位名称和面试时间
3. WHEN User创建或编辑面试记录, THE Notification_Service SHALL 更新相应的提醒通知

### Requirement 14: 数据导出

**User Story:** 作为求职者，我希望导出我的求职数据，以便备份或在其他地方使用。

#### Acceptance Criteria

1. THE Data_Exporter SHALL 允许User导出所有打卡记录
2. THE Data_Exporter SHALL 允许User导出所有岗位记录
3. THE Data_Exporter SHALL 允许User导出所有面试记录
4. THE Data_Exporter SHALL 允许User导出所有笔记
5. THE Data_Exporter SHALL 以JSON格式生成导出文件
6. THE Data_Exporter SHALL 在导出文件名中包含导出日期（格式：YYYYMMDD）
7. WHEN User触发导出操作, THE Data_Exporter SHALL 调用微信小程序文件保存API将文件保存到用户设备

### Requirement 15: 数据持久化

**User Story:** 作为求职者，我希望我的数据能够可靠保存，以便不丢失重要的求职信息。

#### Acceptance Criteria

1. THE Miniapp SHALL 使用微信小程序Local_Storage API存储所有数据
2. WHEN User创建或更新任何记录, THE Miniapp SHALL 立即将变更同步到Local_Storage
3. WHEN 存储操作失败, THE Miniapp SHALL 向User显示错误提示"数据保存失败，请重试"
4. THE Miniapp SHALL 在应用启动时从Local_Storage加载所有数据
5. IF Local_Storage数据损坏或格式错误, THEN THE Miniapp SHALL 初始化为空数据并向User显示警告"数据加载失败，已重置"

### Requirement 16: 数据验证

**User Story:** 作为开发者，我希望系统验证所有用户输入，以便保证数据质量和应用稳定性。

#### Acceptance Criteria

1. WHEN User提交岗位记录, THE Job_Manager SHALL 验证公司名称和岗位名称非空
2. WHEN User提交打卡记录, THE Job_Manager SHALL 验证投递数量和面试数量为非负整数
3. WHEN User提交面试记录, THE Interview_Manager SHALL 验证已选择关联岗位和面试时间
4. WHEN User输入超过最大长度限制的文本, THE Miniapp SHALL 截断文本至最大长度并提示User
5. IF 必填字段为空, THEN THE Miniapp SHALL 显示错误提示并阻止提交

### Requirement 17: 用户界面导航

**User Story:** 作为求职者，我希望能够方便地在不同功能之间切换，以便高效使用应用。

#### Acceptance Criteria

1. THE Miniapp SHALL 在底部显示Tab Bar导航栏
2. THE Miniapp SHALL 在Tab Bar中提供4个标签页：首页、岗位、面试、我的
3. WHEN User点击"首页"标签, THE Miniapp SHALL 显示打卡页面和数据概览
4. WHEN User点击"岗位"标签, THE Miniapp SHALL 显示岗位管理列表
5. WHEN User点击"面试"标签, THE Miniapp SHALL 显示面试记录列表
6. WHEN User点击"我的"标签, THE Miniapp SHALL 显示个人中心和设置页面
7. THE Miniapp SHALL 高亮显示当前激活的标签页

### Requirement 18: 首页数据概览

**User Story:** 作为求职者，我希望在首页快速查看关键数据，以便了解整体求职进展。

#### Acceptance Criteria

1. THE Miniapp SHALL 在首页显示今日是否已打卡的状态
2. THE Miniapp SHALL 在首页显示连续打卡天数
3. THE Miniapp SHALL 在首页显示总投递数量
4. THE Miniapp SHALL 在首页显示获得面试数量
5. THE Miniapp SHALL 在首页显示获得offer数量
6. THE Miniapp SHALL 在首页提供快捷按钮跳转到添加岗位和添加面试页面

### Requirement 19: 应用性能

**User Story:** 作为求职者，我希望应用响应迅速，以便流畅使用。

#### Acceptance Criteria

1. WHEN User打开任何页面, THE Miniapp SHALL 在500毫秒内完成页面渲染
2. WHEN User执行数据查询操作（如筛选、搜索）, THE Miniapp SHALL 在200毫秒内返回结果
3. WHEN User执行数据写入操作（如创建、更新记录）, THE Miniapp SHALL 在100毫秒内完成Local_Storage写入
4. WHEN 页面包含图表, THE Miniapp SHALL 在1秒内完成图表渲染

### Requirement 20: 错误处理

**User Story:** 作为求职者，当应用出现错误时，我希望收到清晰的提示，以便知道如何处理。

#### Acceptance Criteria

1. IF 任何数据操作失败, THEN THE Miniapp SHALL 显示包含错误原因的提示消息
2. IF Local_Storage空间不足, THEN THE Miniapp SHALL 提示User"存储空间不足，请清理数据或导出备份"
3. IF 网络请求超时（用于未来云备份功能）, THEN THE Miniapp SHALL 提示User"网络连接超时，请检查网络设置"
4. THE Miniapp SHALL 将所有错误信息记录到控制台以便调试
5. IF 发生未预期的错误, THEN THE Miniapp SHALL 显示通用错误提示"操作失败，请稍后重试"并保持应用可用状态
