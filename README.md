# chunkle

莫言小筑博客 —— 基于 Nuxt 4 + Nuxt Content 3 + 原生 SCSS 重构的个人站点。

## 技术栈

- Nuxt 4（SSG 预渲染）
- Nuxt Content 3（Markdown / MDC 文章）
- Vue 3 + TypeScript
- 原生 SCSS（设计令牌 + 分层样式）
- pnpm workspace（依赖版本走 catalog 统一管理）

## 开发

```bash
pnpm install
pnpm dev        # 本地开发
pnpm generate   # 生成静态站点到 .output/public
pnpm preview    # 预览构建产物
pnpm lint       # ESLint 检查
```

## 目录结构

| 目录 | 职责 |
| --- | --- |
| `app/pages`、`app/layouts` | 页面路由与布局 |
| `app/components` | 博客外壳、文章、侧栏小部件与 MDC 内容组件 |
| `app/assets/css`、`app/assets/scss` | 设计令牌与全局分层样式 |
| `app/assets/theme` | 主题原始样式与页面自定义样式 |
| `content/posts` | 博客文章 |
| `server/api`、`shared/utils` | 站点统计接口与共享工具 |
| `scripts` | 主题迁移、样式注入与内容迁移脚本 |
| `docs` | 组件工程规范与 Git 提交规范 |

## 文档

工程规范入口见 [`docs/README.md`](./docs/README.md)，提交信息格式见 [`docs/12-git-commit-conventions.md`](./docs/12-git-commit-conventions.md)。
