# LLM News Monitor (信息搜集与 AI 分析)

一个基于 Exa AI 和 LLM 的自动化资讯搜集与实时监控系统。

## 主要功能

- **自动化搜集**: 利用 Exa.ai 高级搜索，实时抓取 Twitter (X) 等平台的最新模型发布、SOTA 突破等深度资讯。
- **AI 智能分析**: 自动总结内容、评分 (0-10) 并按照 S/A/B/C 等级分类。
- **实时同步**: 采用 SSE (Server-Sent Events) 技术，无需刷新即可在界面看到最新推送。
- **精美移动端 UI**: 专为移动端体验设计的极简风格，支持 PC 端模拟框显示。
- **灵活配置**: 可在界面直接配置 OpenAI/Gemini/Anthropic 等接口，支持连通性测试和模型自动抓取。

## 快速开始

### 1. 安装依赖
```bash
npm install
cd client && npm install
```

### 2. 配置环境
在根目录下创建 `.env` 文件 (已在 .gitignore 中忽略):
```env
EXA_API_KEY=your_exa_key
OPENAI_API_KEY=your_llm_key
OPENAI_BASE_URL=https://api.openai.com/v1
```

### 3. 运行项目
```bash
# 同时启动后端和前端
npm run dev
```

## 技术栈
- **Backend**: Node.js, Express, SQLite, OpenAI SDK
- **Frontend**: React, Tailwind CSS, Lucide Icons, Axios
- **Service**: Exa AI API, LLM API

## 许可证
MIT
