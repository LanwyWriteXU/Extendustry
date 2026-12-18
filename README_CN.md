# Extendustry 扩展工坊

一个可视化的 Scratch 扩展编辑器。用积木方式设计积木并实时预览，在编辑器里写积木实现，最后导出可直接被 Scratch 加载的扩展文件。

## 功能特性

- 7 种积木类型：命令、报告、布尔、事件、帽子、循环、分支
- 7 种元素类型：标签、文本、数字、下拉菜单、颜色、布尔值、分支
- 三栏工作台：积木库、积木设计与预览、实现代码同屏展示
- 操作码与元素 ID 实时校验
- 积木库：新建、切换、上下排序、删除
- Monaco 代码编辑器，自动列出参数，可一键重置代码模板
- 扩展设定：名称、ID、作者、协议、描述、颜色、图标
- `.ext` 项目文件：新建 / 打开 / 保存 / 另存为，兼容旧版项目
- 导出可直接运行的 Scratch 非沙盒扩展 `.js`
- TypeScript（strict）+ Blockly 13 + React 18 + Vite 4
- 中英文界面、深浅色主题

## 快速开始

需要 Node.js 22+ 和 pnpm。

```bash
pnpm install
pnpm dev      # 启动开发服务器
pnpm typecheck # tsc --noEmit 类型检查
pnpm build     # 先类型检查再构建到 online/
pnpm preview  # 预览构建结果
```

## 使用流程

1. 左栏管理积木：新建、切换、上移、下移、删除。
2. 中栏设置操作码和积木类型，添加/排序/编辑元素，Blockly 预览实时更新。
3. 右栏编写积木实现；改过元素后可点「重置模板」重新生成参数声明。
4. 顶栏「项目设定」里配置扩展名称、ID、颜色、图标等。
5. 「文件 > 保存项目」保存 `.ext`，「文件 > 导出扩展」导出 `.js`。

## 项目结构

```
Extendustry/
├── src/
│   ├── App.jsx                  # 三栏工作台布局
│   ├── app/                     # 主题
│   ├── shared/                  # 国际化、消息反馈、工具
│   └── features/
│       ├── project/             # 状态、reducer、文件读写、顶栏、设定对话框
│       ├── blocks/              # 积木库、积木设置、元素编辑、Blockly 预览
│       └── code/                # 代码面板、代码模板、扩展生成
├── docs/DESIGN.md               # 项目设计、数据模型、布局、架构与路线图
├── docs/PLAN.md                 # 里程碑与任务拆解
├── docs/TODO.md                 # 当前执行清单
├── public/                      # 静态资源（Blockly 媒体、标题、循环图标）
├── online/                      # GitHub Pages 使用的构建产物
├── index.html
├── vite.config.js
└── package.json
```

## 文档

- [docs/DESIGN.md](docs/DESIGN.md) — 项目目标、数据模型、工作台布局、架构设计与开发规范。
- [docs/PLAN.md](docs/PLAN.md) — 里程碑、任务拆解与验收标准。
- [docs/TODO.md](docs/TODO.md) — 当前阶段执行清单。
- [README.md](README.md) — English README.

## 许可证

GNU General Public License v3.0
