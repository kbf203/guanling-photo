# 影像智拍 - GUAN LING 摄影AI助手

一款基于AI大模型的智能摄影助手应用，为"天开创聚津门"全国大学生智能科技创新创业挑战赛打造。

## 功能特性

1. **实时模特动作指导** - AI分析人物姿态，给出专业调整建议
2. **光影预判分析** - 智能分析光线角度、强度、色温
3. **智能构图取景** - 自动推荐构图方案，辅助取景
4. **成片效果预判** - 提前模拟成片效果
5. **智能筛选照片** - 自动识别废片，标记优质照片
6. **后期重复工作自动化** - 批量基础调色、风格统一

## 技术架构

- **前端**: Expo 54 + React Native
- **后端**: Express.js + AI服务
- **品牌IP**: GUAN LING

## 本地开发

### 1. 安装依赖

```bash
cd client
pnpm install
```

### 2. 运行开发服务器

```bash
npx expo start
```

### 3. 在手机预览

下载 Expo Go APP，扫描终端显示的二维码即可在手机上预览。

## 打包APK安装包

### 方式一：本地打包（需要Android SDK）

```bash
# 生成本地Android项目
npx expo prebuild --platform android

# 打包Debug APK
cd android
./gradlew assembleDebug

# APK文件位置: android/app/build/outputs/apk/debug/app-debug.apk
```

### 方式二：云端打包（推荐，无需安装SDK）

1. 安装 EAS CLI
```bash
npm install -g eas-cli
```

2. 登录 Expo 账号
```bash
eas login
```

3. 构建APK
```bash
eas build --platform android --profile preview
```

4. 下载APK安装到手机

### 方式三：使用 Expo Go 直接运行

1. 手机安装 Expo Go (Android / iOS)
2. 电脑运行 `npx expo start`
3. 手机Expo Go扫描二维码
4. 应用即在手机运行

## 项目结构

```
client/
├── app/                    # 路由配置
│   ├── (tabs)/            # Tab导航页面
│   │   ├── index.tsx      # 相机拍摄页
│   │   ├── gallery.tsx   # 相册管理页
│   │   ├── edit.tsx       # 后期处理页
│   │   └── settings.tsx   # 设置页
│   ├── onboarding.tsx     # 引导页
│   └── preview.tsx        # 照片预览页
├── screens/               # 页面实现
│   ├── camera/           # 相机拍摄
│   ├── gallery/          # 相册管理
│   ├── edit/             # 后期处理
│   ├── settings/         # 设置
│   ├── preview/          # 照片预览
│   └── onboarding/       # 引导页
├── assets/               # 静态资源
│   └── guan_ling_*.png   # GUAN LING品牌素材
└── android/              # 原生Android代码（prebuild后生成）

server/
└── src/index.ts          # 后端API
```

## API接口

后端服务运行在 http://localhost:9091

- `GET /api/v1/health` - 健康检查
- `POST /api/v1/analyze` - AI综合分析
- `POST /api/v1/photo/analyze` - 照片质量分析
- `POST /api/v1/photo/edit` - 照片风格化编辑
- `POST /api/v1/photos/filter` - 批量照片筛选

## 品牌IP

GUAN LING - 银蓝色短发的日系二次元少女，影像智拍的品牌形象大使。

## 版本

v1.0.0

## 参赛信息

- 赛事: 天开创聚津门 - 全国大学生智能科技创新创业挑战赛
- 作品: 影像智拍 - 基于AI大模型的智能摄影助手
