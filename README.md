# Amazon Seller Hub CMS

亚马逊卖家资讯站 - 内容管理系统

## 项目简介

这是一个基于 Next.js 14+ 的内容管理系统，专为亚马逊卖家资讯网站设计。系统采用模块化的内容结构，支持多种内容类型，提供可视化编辑和实时预览功能。

## 技术栈

- **前端框架**: Next.js 14+ (App Router)
- **UI 组件库**: Ant Design 5
- **富文本编辑**: TipTap
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: Prisma
- **认证**: JWT + Cookie
- **语言**: TypeScript

## 功能特性

### 前台功能
- 首页展示
- 资讯列表和详情页
- 工具列表和 FBA 利润计算器
- 响应式设计

### 后台管理
- 模板管理：创建和管理资讯模板
- 资讯编辑：三栏可视化编辑器，实时预览
- 模块系统：7种内容模块（富文本、图片、提示框、引用等）
- 版本控制：自动保存草稿，支持版本历史
- 发布管理：发布/取消发布/软删除/恢复

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/dzany0814/HTML.git
cd HTML
```

### 2. 安装依赖

```bash
npm install
```

### 3. 初始化数据库

```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 5. 登录管理后台

访问 http://localhost:3000/admin/login

默认管理员账号：
- 邮箱: `admin@local`
- 密码: `Admin12345!`

## 项目结构

```
├── app/
│   ├── admin/           # 管理后台页面
│   │   ├── news/        # 资讯管理
│   │   ├── templates/   # 模板管理
│   │   ├── content/     # 内容管理
│   │   ├── review/      # 审核队列
│   │   └── audit/       # 审计日志
│   ├── api/             # API 路由
│   ├── components/      # 共用组件
│   ├── lib/             # 工具函数
│   ├── news/            # 前台资讯页
│   └── tools/           # 前台工具页
├── prisma/
│   ├── schema.prisma    # 数据库模型
│   └── seed.ts          # 种子数据
├── docs/
│   └── CMS使用手册.md   # 详细使用文档
└── public/              # 静态资源
```

## 内容模块类型

| 模块 | 标识 | 用途 |
|------|------|------|
| 富文本 | richText | 文章正文、段落 |
| 图片 | image | 单张图片展示 |
| 图库 | gallery | 多图展示 |
| 提示框 | callout | 重点信息提示 |
| 引用 | quote | 引用文字 |
| 分割线 | divider | 内容分隔 |
| 按钮 | cta | 行动号召按钮 |

## 使用文档

详细使用说明请参阅 [CMS使用手册](./docs/CMS使用手册.md)

## 许可证

MIT License
