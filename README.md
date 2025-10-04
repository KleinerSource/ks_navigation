# 导航站管理系统

基于 Vue 3 + Vite 开发的导航站前端项目,支持通过后台管理界面配置卡片。

## 功能特性

- ✨ **前台展示**: 响应式卡片布局、动画效果、内部/外部打开方式
- 🎨 **后台管理**: 可视化配置界面、卡片增删改查、拖动排序
- 📦 **配置管理**: JSON 格式存储、导入导出配置
- 🎯 **灵活布局**: 支持 2/3/4/6 列布局切换

## 项目结构

```
├── public/
│   └── config.json          # 配置文件(核心)
├── src/
│   ├── assets/
│   │   └── style.css        # 全局样式
│   ├── router/
│   │   └── index.js         # 路由配置
│   ├── views/
│   │   ├── Home.vue         # 前台展示页面
│   │   └── Admin.vue        # 后台管理页面
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问:
- 前台: http://localhost:5173
- 后台: http://localhost:5173/admin

### 3. 构建生产版本

```bash
npm run build
```

## 配置说明

### config.json 结构

```json
{
  "cardsPerRow": 3,                    // 横排卡片数量: 2/3/4/6
  "pageTitle": "常用站点导航",         // 页面标题
  "footerText": "© 2025 导航站...",    // 底部文字
  "cards": [
    {
      "id": 1,
      "title": "卡片标题",
      "description": "卡片描述",
      "url": "https://example.com",
      "icon": "fas fa-rocket",         // Font Awesome 图标
      "iconColor": "icon-rocket",      // 图标颜色样式
      "openInIframe": true,            // true=内部打开, false=外部打开
      "order": 1                       // 排序
    }
  ]
}
```

### 图标颜色样式

- `icon-rocket`: 红色渐变
- `icon-edit`: 橙色渐变
- `icon-file-alt`: 绿色渐变
- `icon-link`: 蓝色渐变
- `icon-key`: 紫粉渐变
- `icon-blog`: 红色渐变2
- `icon-robot`: 深蓝渐变

## 后台管理功能

访问 `/admin` 进入后台管理界面:

1. **全局配置**
   - 修改页面标题、底部文字
   - 调整横排卡片数量(2/3/4/6列)
   - 保存/导出/导入配置

2. **卡片管理**
   - 添加新卡片
   - 编辑卡片信息(标题、描述、URL、图标、打开方式等)
   - 删除卡片
   - 调整卡片顺序(上移/下移)

3. **配置导出/导入**
   - 导出配置为 JSON 文件备份
   - 导入已有配置文件快速恢复

## 使用流程

1. 访问 `/admin` 进入后台管理
2. 添加/编辑卡片信息
3. 调整全局配置(标题、布局等)
4. 点击"保存配置"下载新的 `config.json`
5. 将下载的 `config.json` 替换到 `public/config.json`
6. 刷新前台页面查看效果

## 技术栈

- Vue 3 (Composition API)
- Vue Router 4
- Vite 5
- Bootstrap 5
- Font Awesome 6

## 注意事项

- 所有配置通过 `public/config.json` 管理,无需后端服务
- 后台修改后需下载并手动替换 `config.json` 文件
- 图标使用 Font Awesome,支持所有 FA 图标类名
- 内部打开使用 iframe,外部打开使用新窗口
