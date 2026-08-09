# API Tester

> 纯单文件 HTML 实现的接口测试工具，浏览器打开即用，无需安装任何环境。

适合未安装 Postman/ApiPost 等工具的电脑环境时快速调试接口，或临时需要发起 HTTP 请求验证服务端响应的场景。

## 功能概览

| 能力 | 说明 |
|------|------|
| 接口管理 | 接口列表、搜索、新建/复制/删除，支持文件夹分组 |
| 环境配置 | 独立维护多套环境（baseUrl + headers + auth + cookies），选定后请求自动携带 |
| 请求方法 | GET / POST / PUT / DELETE / PATCH / HEAD / OPTIONS |
| 请求体 | none / form-data / x-www-form-urlencoded / raw（JSON、XML、Text、HTML） |
| 认证方式 | Bearer Token / Basic Auth / 自定义 Header |
| 响应展示 | 响应头、响应体（预览/原始/JSON 美化）、实际请求详情、控制台日志 |
| 图片预览 | 验证码、图片资源响应自动切换预览模式 |
| CORS 代理 | 内置 4 种本地代理方案（PowerShell / Python / CMD / Node.js），绕过浏览器 CORS 限制 |
| 导入导出 | 兼容 Postman Collection v2.1 格式，可导入导出接口和环境 |
| 数据持久化 | 基于 localStorage 自动保存，支持 v1→v2 数据迁移 |

## 快速开始

### 1. 打开工具

直接用浏览器打开 `api-tester.html` 即可，无需启动服务器，无需安装任何依赖。

```
# 方式一：双击文件打开（默认浏览器）
api-tester.html

# 方式二：拖拽到浏览器窗口
将 api-tester.html 拖入 Chrome / Edge / Firefox
```

### 2. 发起第一个请求

1. 在顶部 URL 栏选择请求方法（如 `GET`）
2. 输入接口地址（如 `https://httpbin.org/get`）
3. 点击 **发送** 按钮
4. 下方响应区查看结果

### 3. 配置环境（可选）

点击顶部环境栏的 **管理环境**，创建环境并配置：

| 配置项 | 作用 |
|--------|------|
| Base URL | 请求路径自动拼接（接口只需写 `/api/xxx`） |
| Headers | 该环境下所有请求自动携带的公共请求头 |
| Auth | Bearer Token 或 Basic Auth 认证信息 |
| Cookies | 自动注入到请求 Cookie 头 |

选定环境后，所有请求自动应用该环境配置，无需手写 `{{var}}` 变量。

## 使用方法

### 接口管理

- **新建接口**：侧边栏工具栏点击「+ 新建」
- **搜索接口**：侧边栏顶部搜索框，支持名称和 URL 模糊匹配
- **复制接口**：鼠标悬停接口项，点击复制图标
- **删除接口**：鼠标悬停接口项，点击删除图标
- **保存修改**：编辑请求参数后点击 **保存** 按钮，自动持久化到 localStorage

### 请求配置

通过请求区域的 Tab 切换不同配置面板：

| Tab | 说明 |
|-----|------|
| Params | Query 查询参数，键值对形式 |
| Headers | 请求头，键值对形式 |
| Body | 请求体，支持 none / form-data / x-www-form-urlencoded / raw |
| Auth | 认证配置，Bearer Token / Basic Auth |
| Cookie | Cookie 键值对 |

### 响应查看

响应区域提供 4 个 Tab：

| Tab | 说明 |
|-----|------|
| 响应头 | 展示所有浏览器暴露的响应头，附 CORS 限制说明 |
| 响应体 | 支持预览（图片/HTML 自动渲染）、原始文本、JSON 语法高亮美化 |
| 实际请求 | 展示最终发送的完整请求信息（含环境注入的 headers/auth/cookies） |
| 控制台 | 请求日志：时间、方法、URL、状态码、耗时、响应大小 |

> **图片预览**：当响应 Content-Type 为 `image/*` 时，自动切换到预览模式直接展示图片，适用于验证码等场景。

### 导入导出

侧边栏工具栏提供导入/导出按钮：

**导入格式支持：**

| 格式 | 说明 |
|------|------|
| Postman Collection v2.1 | 兼容 Postman / ApiPost 导出的 JSON 文件 |
| 本工具格式 | 本工具自行导出的 JSON 文件 |

**导出格式支持：**

| 格式 | 说明 |
|------|------|
| Postman Collection v2.1 | 可直接导入 Postman / ApiPost |
| 本工具格式 | 包含完整环境、认证等扩展信息 |

**环境导入导出：**

在环境管理弹窗中，支持单独导出/导入环境配置，格式兼容 Postman Environment。

## CORS 代理配置

### 背景

浏览器存在 CORS（跨域资源共享）安全策略，跨域请求时仅暴露 7 个 safelisted 响应头（`Cache-Control`、`Content-Language`、`Content-Length`、`Content-Type`、`Expires`、`Last-Modified`、`Pragma`）。其他响应头（如 `Captcha-Key`、`Set-Cookie`、`Authorization` 等）需服务端通过 `Access-Control-Expose-Headers` 声明才会返回。

### 解决方案

工具内置 4 种本地代理方案，通过本地 HTTP 服务转发请求，绕过浏览器沙箱限制，获取完整响应头：

| 方案 | 运行环境 | 推荐度 | 说明 |
|------|----------|--------|------|
| PowerShell | Windows 自带 | 推荐 | 无需安装任何环境，复制命令到终端执行即可 |
| Python | Python 3.7+ | 备选 | 支持 ThreadingHTTPServer 并发 + 端口占用自动重试 |
| CMD | Windows 自带 | 备选 | bat 内嵌 PowerShell，适合不便直接用 PowerShell 的场景 |
| Node.js | Node.js | 备选 | 需额外安装 Node.js 运行时 |

### 使用步骤

1. 点击顶部环境栏的 **代理** 按钮，打开代理配置弹窗
2. 选择代理方案 Tab（PowerShell / Python / CMD / Node.js）
3. 开启代理开关
4. 配置端口号（默认 `7890`）
5. 复制生成的命令，粘贴到终端/命令行执行
6. 确认代理服务启动后（终端显示监听信息），回到工具发起请求

> 开启代理模式后，所有请求会自动改写为 `http://localhost:{port}/proxy?url={编码后的目标URL}`，由本地代理转发并返回完整响应头。

### 代理端口说明

- 默认端口 `7890`
- Python 方案支持端口占用自动重试：7890 → 7891 → 7892 → ... → 7895（最多尝试 6 个端口）
- 如遇 `WinError 10013`（端口被系统保留），Python 方案会自动切换到下一个可用端口
- 可在代理配置弹窗中自定义端口号

## 技术细节

### 架构

- **单文件 HTML**：所有 HTML、CSS、JavaScript 内联在一个 `.html` 文件中，无外部依赖
- **数据存储**：基于浏览器 `localStorage`，自动持久化，页面刷新不丢失
- **数据迁移**：支持 v1 → v2 数据结构自动迁移
- **兼容性格式**：导入导出严格遵循 Postman Collection v2.1 Schema

### 代理原理

```
浏览器 → 本地代理 (localhost:7890) → 目标服务器
                ↓
         返回完整响应头
         (Access-Control-Expose-Headers: *)
```

本地代理作为中间人，直接发起 HTTP 请求（不经过浏览器沙箱），在响应中添加 `Access-Control-Expose-Headers: *`，使浏览器可以读取所有响应头。

### 文件结构

```
api-tester/
├── api-tester.html   # 工具主体（单文件，约 132KB）
├── README.md         # 本文档
├── LICENSE           # Apache License 2.0
└── .gitignore
```

## 浏览器兼容性

| 浏览器 | 支持情况 |
|--------|----------|
| Chrome 90+ | 完全支持 |
| Edge 90+ | 完全支持 |
| Firefox 88+ | 完全支持 |
| Safari 14+ | 基本支持 |

> 推荐使用 Chrome 或 Edge 以获得最佳体验。

## 许可证

[Apache License 2.0](LICENSE)
