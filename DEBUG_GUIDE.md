# 调试指南：岗位添加后不显示

## 问题描述
在岗位编辑页面添加岗位后，返回岗位列表页面时看不到新添加的记录。

## 可能的原因

### 1. 数据确实保存了，但页面没刷新
**检查方法**：
```javascript
// 在微信开发者工具控制台执行
const jobService = require('../../services/jobService')
const jobs = jobService.getAllJobs()
console.log('所有岗位:', jobs)
console.log('岗位数量:', jobs.length)
```

**如果能看到数据**：说明数据已保存，问题在于页面没刷新
**如果看不到数据**：说明数据没保存成功

### 2. 数据保存失败
**检查方法**：
在岗位编辑页面的 `onSubmit()` 方法中添加日志：

```javascript
onSubmit() {
  // ... 验证代码 ...
  
  let result
  
  if (this.data.isEdit) {
    result = jobService.updateJob(this.data.editId, form)
  } else {
    result = jobService.createJob(form)
  }
  
  console.log('保存结果:', result) // 添加这行
  
  if (result.success) {
    // ...
  }
}
```

### 3. onShow 没有触发
**检查方法**：
在岗位列表页面的 `onShow()` 中添加日志：

```javascript
onShow() {
  console.log('onShow 被调用') // 添加这行
  this.loadJobs()
}

loadJobs() {
  console.log('loadJobs 被调用') // 添加这行
  const jobs = jobService.getAllJobs()
  console.log('获取到的岗位数量:', jobs.length) // 添加这行
  // ...
}
```

## 快速诊断步骤

1. **在编辑器中打开控制台**
   - 微信开发者工具 → 点击"控制台"标签

2. **添加一个测试岗位**
   - 公司：测试公司
   - 岗位：测试岗位
   - 类型：秋招
   - 优先级：高

3. **点击保存，观察控制台**
   - 是否看到"添加成功"的Toast？
   - 控制台是否有错误信息？

4. **返回列表页，观察**
   - 控制台是否输出"onShow 被调用"？
   - 岗位数量是否增加？

5. **手动刷新测试**
   - 在列表页下拉刷新
   - 是否能看到新岗位？

## 临时解决方案

如果确认数据已保存，但页面不刷新，可以尝试：

### 方案1：强制刷新（推荐）
修改 `job-edit.js` 的保存成功回调：

```javascript
if (result.success) {
  wx.showToast({
    title: this.data.isEdit ? '修改成功' : '添加成功',
    icon: 'success',
    duration: 1500
  })
  
  // 方案1：使用 setTimeout 确保 Toast 显示
  setTimeout(() => {
    wx.navigateBack({
      success: () => {
        // 返回后刷新上一页（如果需要）
        const pages = getCurrentPages()
        if (pages.length >= 2) {
          const prevPage = pages[pages.length - 2]
          if (prevPage.loadJobs) {
            prevPage.loadJobs()
          }
        }
      }
    })
  }, 1500)
}
```

### 方案2：使用 EventChannel 通信
**job-edit.js** 修改：

```javascript
if (result.success) {
  // 通知上一页刷新
  const eventChannel = this.getOpenerEventChannel()
  if (eventChannel) {
    eventChannel.emit('refreshJobs')
  }
  
  wx.showToast({
    title: this.data.isEdit ? '修改成功' : '添加成功',
    icon: 'success'
  })
  setTimeout(() => wx.navigateBack(), 1500)
}
```

**jobs.js** 修改 `onAddJob()`：

```javascript
onAddJob() {
  wx.navigateTo({
    url: '/pages/job-edit/job-edit',
    events: {
      refreshJobs: () => {
        this.loadJobs()
      }
    }
  })
}
```

## 检查清单

- [ ] 数据是否真的保存了（控制台检查）
- [ ] onShow 是否被调用（添加日志）
- [ ] loadJobs 是否被调用（添加日志）
- [ ] getAllJobs 是否返回了正确的数据（添加日志）
- [ ] 是否有筛选条件隐藏了新数据（检查状态筛选）
- [ ] 是否有搜索关键词过滤了数据（检查搜索框）

## 其他可能的问题

### 筛选条件
如果默认选择了某个状态筛选，新添加的岗位可能被过滤掉了。

**检查**：
- 列表页顶部的状态筛选是否选择了"全部"？
- 新添加的岗位状态是否符合当前筛选？

### 异步问题
如果 `setTimeout` 时间太短，页面可能还没返回就刷新了。

**建议**：将 1500ms 改为 1600ms 或使用回调方式

## 如何修复

如果确认是页面刷新问题，我可以帮你修改代码。请告诉我：
1. 控制台能看到保存成功的提示吗？
2. 用控制台检查，数据是否真的保存了？
3. 下拉刷新后能看到新数据吗？
