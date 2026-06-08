# 问题排查指南

## ✅ 已修复的问题

### 1. WXSS 编译错误
**错误信息**: `app.wxss(63:1): unexpected token '*'`

**原因**: CSS 通配符选择器 `*` 在微信小程序中有兼容性问题

**解决方案**: 
- ✅ 已移除 `* { box-sizing: border-box; }` 样式
- 微信小程序默认已经处理了盒模型，不需要额外设置

### 2. TabBar 图标缺失
**问题**: app.json 中配置的图标文件不存在

**解决方案**:
- ✅ 已临时移除 TabBar 的图标配置
- TabBar 只显示文字，功能正常
- **后续**: 可以添加真实图标（81x81px PNG）

## ⚠️ 可以忽略的警告

### 1. SharedArrayBuffer 警告
```
[Deprecation] SharedArrayBuffer will require cross-origin isolation...
```
**说明**: 这是浏览器内核的警告，不影响小程序功能，可以忽略

### 2. 游客模式警告
```
游客模式下，调用 wx.operateWXData 是受限的
```
**说明**: 因为使用测试 AppID（touristappid），某些高级 API 无法调用
**影响**: 不影响核心功能开发和测试
**解决**: 如需使用完整功能，需要注册真实的小程序 AppID

### 3. webapi_getwxaasyncsecinfo:fail
```
SystemError (appServiceSDKScriptError)
{"errMsg":"webapi_getwxaasyncsecinfo:fail "}
```
**说明**: 游客模式下安全相关 API 无法调用
**影响**: 不影响开发
**解决**: 使用真实 AppID 即可

## 🚀 现在应该可以正常运行了

### 验证步骤
1. 在微信开发者工具中点击"编译"
2. 应该能看到首页界面
3. TabBar 显示4个文字标签（首页、岗位、面试、我的）
4. 可以点击 TabBar 切换页面

## 📝 后续优化建议

### 1. 添加 TabBar 图标
在 `miniprogram/assets/icons/` 目录下添加以下图标文件：
- `home.png` / `home-active.png`
- `job.png` / `job-active.png`
- `interview.png` / `interview-active.png`
- `profile.png` / `profile-active.png`

然后在 `app.json` 中恢复图标配置。

### 2. 注册真实 AppID（可选）
如果需要使用以下功能，需要注册真实的小程序：
- 订阅消息（提醒功能）
- 真机调试
- 分享功能
- 发布上线

注册地址：https://mp.weixin.qq.com/

### 3. 图标资源推荐
免费图标网站：
- iconfont：https://www.iconfont.cn/
- Iconify：https://iconify.design/
- Flaticon：https://www.flaticon.com/

## 🐛 如果还有其他问题

### 页面空白
**检查**:
1. 页面文件是否存在（.js, .json, .wxml, .wxss）
2. 控制台是否有 JavaScript 错误
3. app.json 中页面路径是否正确

### 无法保存数据
**检查**:
1. 控制台是否有 storage 相关错误
2. 数据大小是否超过限制（单个 key 1MB，总共 10MB）

### Service 引用报错
**检查**:
1. 服务文件路径是否正确
2. 使用相对路径引用，例如：`const jobService = require('../../services/jobService')`

## 💡 调试技巧

### 1. 使用 console.log
在关键位置添加日志：
```javascript
console.log('用户数据:', userData)
console.log('保存结果:', result)
```

### 2. 查看 Storage
在控制台 > Storage 标签中可以查看存储的数据

### 3. 清除缓存
工具栏 > 清缓存 > 清除所有缓存

### 4. 模拟器 vs 真机
- 模拟器：开发调试
- 真机：测试实际效果（storage、提醒等）

## 📞 需要帮助？

如果遇到其他问题：
1. 查看微信开发者工具控制台的错误信息
2. 检查相关文件是否存在
3. 确认代码语法是否正确

---

**最后更新**: 2026-06-07
