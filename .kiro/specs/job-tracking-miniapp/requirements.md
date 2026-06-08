# Requirements Document

## Introduction

求职打卡小程序是一个微信小程序，用于帮助秋招实习求职者记录和管理求职活动。该小程序采用单机版设计，所有数据存储在用户本地设备，提供打卡记录、面试记录和复盘功能，帮助用户系统化管理求职过程。

## Glossary

- **MiniApp**: 求职打卡微信小程序系统
- **User**: 使用小程序的求职者
- **Check_In**: 每日求职活动打卡记录
- **Job_Record**: 投递的公司和岗位信息记录
- **Interview_Record**: 面试过程和结果的详细记录
- **Local_Storage**: 微信小程序本地数据存储（wx.storage）
- **Review_Note**: 求职复盘和经验总结笔记
- **Status**: 岗位当前所处的求职阶段状态
- **Data_Statistics**: 求职数据的统计和可视化展示
- **Reminder**: 定时提醒功能

## Requirements

### Requirement 1: 每日打卡记录

**User Story:** 作为求职者，我想要记录每日的求职活动打卡，以便培养求职习惯并追踪求职进度。

#### Acceptance Criteria

1. WHEN User点击打卡按钮, THE MiniApp SHALL创建一条包含当前日期的Check_In记录
2. WHEN 创建Check_In记录时, THE MiniApp SHALL允许User填写今日总结、投递数量、面试数量
3. THE MiniApp SHALL在Local_Storage中持久化存储所有Check_In记录
4. THE MiniApp SHALL在日历视图中展示所有已打卡日期
5. THE MiniApp SHALL计算并展示连续打卡天数
6. WHEN User已在当日打卡, THE MiniApp SHALL禁用打卡按钮并显示已打卡状态
7. THE MiniApp SHALL支持User查看历史Check_In记录详情

### Requirement 2: 岗位信息管理

**User Story:** 作为求职者，我想要记录投递的公司和岗位信息，以便集中管理所有求职目标。

#### Acceptance Criteria

1. WHEN User提交岗位信息, THE MiniApp SHALL创建包含公司名称、岗位名称、岗位类型、工作地点、投递时间、投递渠道的Job_Record
2. THE MiniApp SHALL支持User为Job_Record设置Status（待投递/已投递/简历筛选中/待面试/面试中/已通过/已拒绝/已放弃）
3. THE MiniApp SHALL支持User为Job_Record设置优先级标记（高/中/低）
4. THE MiniApp SHALL在Local_Storage中持久化存储所有Job_Record
5. THE MiniApp SHALL提供Job_Record列表视图，支持按Status和时间筛选排序
6. THE MiniApp SHALL支持User编辑和删除已存在的Job_Record
7. WHEN User选择Job_Record, THE MiniApp SHALL展示包含所有字段和关联Interview_Record的详情页
8. THE MiniApp SHALL允许User为Job_Record添加薪资范围、岗位描述和备注信息

### Requirement 3: 面试记录管理

**User Story:** 作为求职者，我想要详细记录每一场面试的情况，以便复盘和改进面试表现。

#### Acceptance Criteria

1. WHEN User创建Interview_Record, THE MiniApp SHALL要求User关联一个已存在的Job_Record
2. WHEN User提交面试信息, THE MiniApp SHALL创建包含面试时间、面试轮次、面试形式、面试官、面试题目、自评、结果的Interview_Record
3. THE MiniApp SHALL在Local_Storage中持久化存储所有Interview_Record
4. THE MiniApp SHALL提供Interview_Record列表，按面试时间倒序排列
5. THE MiniApp SHALL支持User编辑和删除已存在的Interview_Record
6. WHEN User查看Interview_Record详情, THE MiniApp SHALL展示所有记录字段和关联的Job_Record信息
7. THE MiniApp SHALL允许User为Interview_Record添加待改进点和备注信息
8. THE MiniApp SHALL支持User记录多个面试题目为数组格式

### Requirement 4: 数据统计和可视化

**User Story:** 作为求职者，我想要查看求职数据的统计分析，以便了解求职进展并优化策略。

#### Acceptance Criteria

1. THE MiniApp SHALL计算并展示总投递数量（Status不为待投递的Job_Record数量）
2. THE MiniApp SHALL计算并展示获得面试数量（Status为待面试或面试中或已通过的Job_Record数量）
3. THE MiniApp SHALL计算并展示面试通过率（Status为已通过的数量除以总面试数量）
4. THE MiniApp SHALL使用饼图展示各Status的Job_Record分布
5. THE MiniApp SHALL使用折线图展示按周或月统计的投递趋势
6. THE MiniApp SHALL展示连续打卡天数和总打卡天数
7. THE MiniApp SHALL统计并展示各投递渠道的效果（获得面试比例）
8. WHEN Data_Statistics中无有效数据, THE MiniApp SHALL显示空状态提示

### Requirement 5: 求职资料库

**User Story:** 作为求职者，我想要存储求职相关的资料和经验笔记，以便随时查阅和复习。

#### Acceptance Criteria

1. WHEN User创建笔记, THE MiniApp SHALL创建包含分类、标题、内容的Review_Note
2. THE MiniApp SHALL支持分类（个人信息/面试题/面试经验/求职技巧/自我介绍）
3. THE MiniApp SHALL在Local_Storage中持久化存储所有Review_Note
4. THE MiniApp SHALL提供Review_Note列表，支持按分类筛选
5. THE MiniApp SHALL支持User编辑和删除已存在的Review_Note
6. WHEN User选择Review_Note, THE MiniApp SHALL展示完整的笔记内容
7. THE MiniApp SHALL按创建时间倒序展示Review_Note列表

### Requirement 6: 提醒功能

**User Story:** 作为求职者，我想要设置提醒，以便不错过重要的求职活动。

#### Acceptance Criteria

1. WHERE User启用打卡提醒, THE MiniApp SHALL在User设定的每日时间发送打卡Reminder
2. WHEN Interview_Record的面试时间在24小时内, THE MiniApp SHALL发送面试Reminder
3. THE MiniApp SHALL允许User在设置中配置Reminder的启用状态和时间
4. THE MiniApp SHALL使用微信小程序订阅消息发送Reminder
5. WHEN User点击Reminder通知, THE MiniApp SHALL跳转到对应的功能页面

### Requirement 7: 数据导出和备份

**User Story:** 作为求职者，我想要导出和备份我的求职数据，以便防止数据丢失。

#### Acceptance Criteria

1. WHEN User触发数据导出, THE MiniApp SHALL生成包含所有Job_Record和Interview_Record的JSON格式文件
2. THE MiniApp SHALL支持User下载导出的数据文件到本地设备
3. THE MiniApp SHALL提供数据导入功能，从JSON文件恢复数据
4. WHEN 导入数据时发现格式错误, THE MiniApp SHALL显示错误提示并阻止导入
5. WHERE 微信云开发可用, THE MiniApp SHALL支持User备份数据到云端
6. WHERE 云端存在备份数据, THE MiniApp SHALL允许User从云端恢复数据

### Requirement 8: 数据持久化和完整性

**User Story:** 作为求职者，我想要确保我的数据安全可靠地存储，以便长期使用小程序。

#### Acceptance Criteria

1. THE MiniApp SHALL使用wx.setStorageSync将所有数据写入Local_Storage
2. WHEN 数据写入失败, THE MiniApp SHALL捕获异常并向User显示错误提示
3. THE MiniApp SHALL在应用启动时从Local_Storage加载所有数据
4. WHEN User执行删除操作, THE MiniApp SHALL显示二次确认对话框
5. THE MiniApp SHALL为每条记录生成唯一ID（使用timestamp和随机数组合）
6. THE MiniApp SHALL在数据写入前验证必填字段的完整性
7. WHEN 数据结构版本更新, THE MiniApp SHALL执行数据迁移保持兼容性

### Requirement 9: 用户界面导航

**User Story:** 作为求职者，我想要快速访问各个功能模块，以便高效使用小程序。

#### Acceptance Criteria

1. THE MiniApp SHALL提供包含首页、岗位、面试、我的四个Tab的底部导航栏
2. WHEN User点击Tab, THE MiniApp SHALL切换到对应的页面
3. THE MiniApp SHALL在首页展示打卡功能和数据概览
4. THE MiniApp SHALL在岗位页面展示Job_Record列表和筛选功能
5. THE MiniApp SHALL在面试页面展示Interview_Record列表
6. THE MiniApp SHALL在我的页面展示个人中心、数据统计、资料库、设置入口
7. THE MiniApp SHALL高亮显示当前激活的Tab

### Requirement 10: 状态筛选和搜索

**User Story:** 作为求职者，我想要快速筛选和查找特定的岗位记录，以便专注于当前关注的岗位。

#### Acceptance Criteria

1. THE MiniApp SHALL提供按Status筛选Job_Record的功能
2. THE MiniApp SHALL支持同时选择多个Status进行筛选
3. THE MiniApp SHALL提供搜索框，支持按公司名称或岗位名称搜索Job_Record
4. WHEN User输入搜索关键词, THE MiniApp SHALL实时展示匹配的Job_Record
5. THE MiniApp SHALL支持按创建时间、更新时间、优先级排序Job_Record
6. WHEN 筛选或搜索结果为空, THE MiniApp SHALL显示空状态提示
7. THE MiniApp SHALL在筛选器中显示每个Status对应的Job_Record数量

### Requirement 11: 个性化设置

**User Story:** 作为求职者，我想要个性化配置小程序，以便获得更好的使用体验。

#### Acceptance Criteria

1. THE MiniApp SHALL允许User在设置中配置打卡提醒时间
2. THE MiniApp SHALL允许User启用或禁用面试提醒
3. THE MiniApp SHALL提供两种主题（简洁模式和商务模式）供User选择
4. WHEN User更改主题, THE MiniApp SHALL立即应用新主题的配色和样式
5. THE MiniApp SHALL在Local_Storage中持久化存储User的设置偏好
6. THE MiniApp SHALL在应用启动时加载并应用User的设置偏好
7. THE MiniApp SHALL提供恢复默认设置的功能

### Requirement 12: 数据关联和完整性

**User Story:** 作为求职者，我想要在查看岗位时看到关联的面试记录，以便完整了解该岗位的求职进展。

#### Acceptance Criteria

1. WHEN User查看Job_Record详情, THE MiniApp SHALL展示所有关联的Interview_Record列表
2. THE MiniApp SHALL通过Interview_Record的jobId字段关联到对应的Job_Record
3. WHEN User删除Job_Record, THE MiniApp SHALL同时删除所有关联的Interview_Record
4. WHEN User在Job_Record详情页添加面试, THE MiniApp SHALL自动关联当前Job_Record
5. THE MiniApp SHALL在Interview_Record列表中展示关联的Job_Record的公司名称和岗位名称
6. WHEN Interview_Record关联的Job_Record不存在, THE MiniApp SHALL显示数据异常提示
