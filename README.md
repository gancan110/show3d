# 智慧园区/工厂3D可视化系统

## 项目简介

这是一个基于Vue 3和Three.js的智慧园区/工厂3D可视化系统，用于展示和监控工业场景和水果营养场景的3D模型。

## 技术栈

- **前端框架**：Vue 3
- **路由**：Vue Router
- **3D渲染**：Three.js
- **构建工具**：Vite
- **开发语言**：JavaScript

## 项目结构

```
├── src/
│   ├── api/            # API接口
│   ├── components/     # 组件
│   ├── router/         # 路由配置
│   ├── scenes/         # 3D场景
│   ├── services/       # 服务
│   ├── stores/         # 数据管理
│   ├── utils/          # 工具函数
│   ├── views/          # 页面视图
│   ├── App.vue         # 根组件
│   ├── dataManager.js  # 数据管理器
│   ├── main.js         # 应用入口
│   ├── scene.js        # 场景管理
│   └── uiUpdater.js    # UI更新器
├── .gitignore          # Git忽略文件
├── index.html          # 入口HTML
├── package.json        # 项目配置
├── tutorial.html       # 教程页面
└── vite.config.js      # Vite配置
```

## 功能模块

### 1. 工业场景
- 3D工厂可视化
- 设备监控
- 告警面板
- 状态图例

### 2. 水果营养场景
- 3D水果模型
- 营养成分展示
- 交互式查看

### 3. 模型管理
- 模型库
- 模型上传
- 模型预览

## 安装和运行

### 安装依赖

```bash
npm install
```

### 开发模式运行

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 主要组件说明

### 导航组件
- `NavigationBar.vue`：顶部导航栏，提供场景切换功能

### 工业场景组件
- `IndustrialScene.vue`：工业场景3D渲染
- `ControlPanel.vue`：控制面板
- `DevicePanel.vue`：设备面板
- `AlarmPanel.vue`：告警面板
- `StatusLegend.vue`：状态图例
- `DeviceInfoOverlay.vue`：设备信息覆盖层

### 水果营养场景组件
- `FruitNutritionScene.vue`：水果营养场景3D渲染
- `NutritionPanel.vue`：营养成分面板

### 模型管理组件
- `ModelLibrary.vue`：模型库
- `ModelUploader.vue`：模型上传器

## 路由配置

- `/`：默认路由，重定向到工业场景
- `/industrial`：工业场景
- `/fruit`：水果营养场景
- `/models`：模型管理

## 数据管理

- `dataManager.js`：全局数据管理器，处理场景数据和状态
- `modelService.js`：模型服务，处理模型的加载和管理

## 注意事项

1. 项目使用Three.js进行3D渲染，需要现代浏览器支持
2. 模型上传功能需要后端服务支持
3. 工业场景数据需要根据实际设备进行配置
4. 水果营养数据需要根据实际需求进行更新

## 扩展建议

1. 添加用户认证系统
2. 集成实时数据接口
3. 增加更多3D场景和模型
4. 优化移动端适配
5. 添加数据可视化图表

## 许可证

MIT License
