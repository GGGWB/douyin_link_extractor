# 🔗 Douyin Link Extractor

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss)
![FFmpeg](https://img.shields.io/badge/FFmpeg-绿色-009639?style=flat-square&logo=ffmpeg)

**⚡ 一键解析 · 无水印下载 · 本地处理 · 隐私安全**

</div>

---

## ✨ 功能特性

| 功能 | 描述 |
|------|------|
| 🔍 **智能解析** | 自动识别抖音分享链接，提取视频ID和下载地址 |
| 💾 **无水印下载** | 通过FFmpeg下载原始画质视频，去除水印 |
| 📁 **自定义路径** | 支持选择任意保存目录，灵活管理视频文件 |
| 🔒 **隐私保护** | 所有处理均在本地完成，无需上传到第三方服务器 |
| ⚡ **一键操作** | 粘贴链接即可自动解析并下载，无需多次点击 |
| 🎨 **现代UI** | 渐变色设计，深色模式支持，响应式布局 |

---

## 🛠️ 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                      用户浏览器 (Client)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  React 19 + TypeScript + Tailwind CSS                 │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │         一键解析并下载按钮                        │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Next.js API Routes                        │
│  ┌──────────────────┐  ┌────────────────────────────────┐  │
│  │   /api/parse     │  │         /api/download          │  │
│  │                  │  │                                │  │
│  │  • 提取URL       │  │  • 接收视频信息                 │  │
│  │  • 解析重定向    │  │  • 调用FFmpeg                   │  │
│  │  • 获取视频地址  │  │  • 保存到指定目录               │  │
│  └──────────────────┘  └────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    FFmpeg (本地调用)                         │
│                                                             │
│     ffmpeg -i <video_url> -c copy -y <output_path>         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** 或 **yarn**
- **FFmpeg** (macOS/Linux/Windows)

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/gggwb/douyin_link_extractor.git
cd douyin_link_extractor

# 2. 安装依赖
npm install

# 3. 配置FFmpeg路径
#    编辑 src/app/api/download/route.ts
#    修改 FFMPEG_PATH 变量为你的FFmpeg路径

# 4. 启动开发服务器
npm run dev

# 5. 打开浏览器访问
#    http://localhost:3000
```

### FFmpeg 配置

在 `src/app/api/download/route.ts` 中修改FFmpeg路径：

```typescript
// macOS 示例
const FFMPEG_PATH = "/usr/local/bin/ffmpeg";

// Windows 示例
const FFMPEG_PATH = "C:\\ffmpeg\\bin\\ffmpeg.exe";

// Linux 示例
const FFMPEG_PATH = "/usr/bin/ffmpeg";
```

---

## 📖 使用指南

### 基本使用

1. **复制抖音分享链接**
   ```
   5.89 fOK:/ h@o.DH 06/14 玩归玩闹归闹，手机不要乱拍照 # 陈翔六点半 https://v.douyin.com/dN8Bl9RHKak/ 复制此链接，打开Dou音搜索，直接观看视频！
   ```

2. **粘贴到输入框**

3. **选择保存目录**（可选，默认 `~/Downloads`）

4. **点击"解析并下载"**

5. **等待完成**，视频将保存到指定目录

### 保存目录示例

| 路径格式 | 示例 | 说明 |
|----------|------|------|
| `~/Downloads` | `/Users/xxx/Downloads` | 用户下载目录 |
| `~/Desktop` | `/Users/xxx/Desktop` | 用户桌面 |
| `/tmp` | `/tmp` | 临时目录 |
| `./videos` | 项目目录下的videos文件夹 | 相对路径 |

---

## 🏗️ 项目结构

```
douyin_link_extractor/
├── src/
│   └── app/
│       ├── api/
│       │   ├── parse/
│       │   │   └── route.ts      # 抖音链接解析API
│       │   └── download/
│       │       └── route.ts      # 视频下载API
│       ├── page.tsx              # 主页面组件
│       ├── layout.tsx            # 布局组件
│       └── globals.css           # 全局样式
├── public/                       # 静态资源
├── package.json                  # 项目配置
├── tsconfig.json                 # TypeScript配置
├── tailwind.config.ts            # Tailwind配置
└── README.md                     # 项目文档
```

---

## 🔧 API 接口

### POST /api/parse

解析抖音分享链接，获取视频信息。

**请求体：**
```json
{
  "shareText": "抖音分享链接文本"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "videoId": "7620393933897501961",
    "title": "视频标题",
    "downloadUrl": "https://...",
    "desc": "视频描述"
  }
}
```

### POST /api/download

使用FFmpeg下载视频到指定目录。

**请求体：**
```json
{
  "downloadUrl": "视频下载地址",
  "title": "视频标题",
  "videoId": "视频ID",
  "saveDir": "~/Downloads"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "fileName": "视频标题.mp4",
    "filePath": "/Users/xxx/Downloads/视频标题.mp4",
    "fileSize": "26.24 MB"
  }
}
```

---

## 🛡️ 安全说明

- ✅ **本地处理**：所有视频处理均在本地完成
- ✅ **无数据上传**：不收集用户信息或视频数据
- ✅ **开源透明**：代码完全开源，可审计
- ⚠️ **仅供学习**：请勿用于商业用途或侵犯版权

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

---

## 📄 许可证

本项目采用 [MIT](LICENSE) 许可证。

---

## 🙏 致谢

- [Next.js](https://nextjs.org/) - React框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [FFmpeg](https://ffmpeg.org/) - 多媒体处理工具
- [Axios](https://axios-http.com/) - HTTP客户端

---

<div align="center">

**如果觉得有用，请给个 ⭐ Star 支持一下！**

Made with ❤️ by [gggwb](https://github.com/gggwb)

</div>
