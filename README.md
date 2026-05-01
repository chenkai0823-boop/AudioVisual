# 吃药提醒 - 微信小程序

## 项目结构

```
/
├── app.js                 # 小程序入口
├── app.json               # 小程序全局配置
├── app.wxss               # 全局样式
├── sitemap.json           # 站点地图配置
├── pages/
│   ├── index/             # 首页 - 今日待服
│   │   ├── index.js
│   │   ├── index.json
│   │   └── index.wxml
│   ├── medicines/         # 药品管理
│   │   ├── medicines.js
│   │   ├── medicines.json
│   │   └── medicines.wxml
│   ├── history/           # 历史记录
│   │   ├── history.js
│   │   ├── history.json
│   │   └── history.wxml
│   └── stats/             # 统计
│       ├── stats.js
│       ├── stats.json
│       └── stats.wxml
```

## 功能特性

### 1. 今日页面
- 显示当天待服药品列表
- 实时统计：已服/总/完成率
- 点击记录服药，逾期自动标记

### 2. 药品管理
- 添加/编辑/删除药品
- 支持设置多个服药时间点
- 设置每次剂量、库存、预警值
- 快速补货功能
- 药品类型：💊药丸/胶囊、🧴冲剂、💉注射

### 3. 历史记录
- 日历视图查看
- 每日服药记录详情
- 统计完成情况

### 4. 统计页面
- 连续服药天数
- 本周服药率（柱状图）
- 库存预警提醒

### 5. 数据存储
- 本地存储，数据保存在设备上

## 使用说明

### 开发
1. 下载并安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具，选择「小程序」项目类型
3. 导入项目，选择此目录
4. 点击「编译」预览效果

### 发布
1. 在微信开发者工具中点击「上传」
2. 登录微信公众平台提交审核
3. 审核通过后即可发布

## 技术说明

- 使用官方微信小程序开发框架
- 数据存储使用 `wx.getStorageSync` / `wx.setStorageSync`
- 所有样式使用 `rpx` 单位适配各种屏幕尺寸

## 后续扩展（可选）

- 添加消息订阅提醒功能
- 接入云开发实现多设备同步
- 药品照片功能
- 数据分析报表
