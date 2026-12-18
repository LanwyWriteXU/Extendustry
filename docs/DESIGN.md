# Extendustry 项目设计与规划

本文档描述项目目标、数据模型、三栏工作台布局、代码架构和后续路线图。

## 1. 项目定位与目标

**一句话**：在浏览器里可视化制作 Scratch 扩展——设计积木、实时预览、编写实现代码，最后一键导出可加载的扩展文件。

### 解决的问题

- 手写 Scratch 扩展要同时维护 `getInfo()` 里的积木定义和方法实现，容易对不上。
- 参数、下拉菜单、分支等样板代码重复，入门门槛高。
- 写完代码看不到积木真实外观，调试成本高。

### 目标用户

- 想给 Scratch 做扩展、但 JS 基础薄弱的创作者。
- 需要快速搭建扩展原型的开发者。

### 非目标

- 不做完整 IDE，不运行或调试生成的扩展。
- 不直接向 Scratch 社区发布扩展。

### 设计原则

1. **所见即所得**：配置改动立即反映在 Blockly 预览上。
2. **一眼看全**：积木库、积木设计、实现代码同时可见，不藏在多层弹窗或标签页里。
3. **导出即可用**：生成的 `.js` 采用非沙盒扩展格式，可直接被 Scratch 加载。
4. **单一数据源**：项目状态集中在一个 reducer 里，界面只是状态的投影。

## 2. 核心概念与数据模型

### 项目 `.ext`

```json
{
  "version": "2.0",
  "extensionName": "My Extension",
  "extensionSettings": {
    "extensionName": "My Extension",
    "extensionId": "myExtension",
    "author": "Extendustry",
    "license": "MIT",
    "description": "",
    "color1": "#66CCFF",
    "extensionIcon": "",
    "blockIcon": ""
  },
  "blocks": [],
  "savedAt": "2026-12-17T00:00:00.000Z"
}
```

- `extensionSettings`：扩展元信息，导出时写入文件头和 `getInfo()`。
- `blocks`：积木数组，顺序就是积木库顺序和导出顺序。
- 图标以 DataURL 保存，单张不超过 100KB。
- 打开旧版文件时自动兼容：`functions[0].code` 会迁移为 `code`，缺失字段补默认值。

### 积木 Block

| 字段 | 说明 |
| --- | --- |
| `id` | 本地唯一标识，时间戳字符串 |
| `opcode` | 操作码，仅允许字母、数字、下划线，项目内不重复 |
| `type` | 积木类型，见下表 |
| `branchCount` | 仅 `CONDITIONAL` 使用，分支数量，最小为 1 |
| `elements` | 元素数组，决定积木外观与参数 |
| `code` | 积木实现代码（class 方法体），为空时导出自动生成默认实现 |

### 元素 Element

| 元素类型 | 字段 | 对应 Scratch 参数 |
| --- | --- | --- |
| `label` | `text` | 无参数，纯文本 |
| `text` | `name`、`defaultValue` | `Scratch.ArgumentType.STRING` |
| `number` | `name`、`defaultValue` | `Scratch.ArgumentType.NUMBER` |
| `dropdown` | `name`、`options`（`[显示文本, 值]`）、`defaultValue` | `Scratch.ArgumentType.STRING` + `menus` |
| `colour` | `name`、`defaultValue` | `Scratch.ArgumentType.COLOR` |
| `boolean` | `name` | `Scratch.ArgumentType.BOOLEAN` |
| `statement` | `name` | 分支文本分隔，供 `CONDITIONAL` 拼接使用 |

参数元素的 `name` 必须符合 `^[a-zA-Z_][a-zA-Z0-9_]*$`，且同一积木内不重复。

### 积木类型

| 类型 | Blockly 连接属性 | Scratch BlockType |
| --- | --- | --- |
| `COMMAND` | 上/下连接 | `COMMAND` |
| `CONDITIONAL` | 上/下连接 + 多分支 | `CONDITIONAL` |
| `LOOP` | 上连接 + 1 个分支 | `LOOP` |
| `EVENT` / `HAT` | 仅下连接 | `HAT` |
| `REPORTER` | 输出值 `Any` | `REPORTER` |
| `BOOLEAN` | 输出值 `Boolean` | `BOOLEAN` |

## 3. 工作台布局

三栏工作台，桌面端同屏展示全部编辑内容：

```
┌──────────────────────────────────────────────────────────────────────┐
│ 顶栏：Logo · 文件菜单 · 项目设定 · 项目名 · 未保存标记 · 语言 · 主题 │
├─────────────┬──────────────────────────────────────┬─────────────────┤
│ 左栏        │ 中栏                                 │ 右栏            │
│ 积木库      │ ① 积木预览（Blockly 实时渲染）       │ 积木代码        │
│ · 新建积木  │ ② 积木设置（opcode / 类型 / 分支数） │ · 参数列表      │
│ · 积木列表  │ ③ 积木元素（增删、排序、属性编辑）   │ · Monaco 编辑器 │
│ · 上下移/删 │                                      │ · 重置模板      │
└─────────────┴──────────────────────────────────────┴─────────────────┘
```

- 所有编辑实时写入项目状态，不需要“保存积木”按钮；只有保存到本机 `.ext` 才算持久化。
- 顶栏的「未保存」标记提示存在未写入磁盘的改动。
- 新建/打开项目会覆盖当前内容，有未保存改动时先确认。
- 切换、新建、删除积木不会丢数据，因此不打断操作。

## 4. 代码架构

### 技术栈

- React 18 + Vite 4 + TypeScript 5（`strict`，`tsc --noEmit` 做类型检查）
- MUI v7（界面组件与主题，统一 4px 小圆角）
- Blockly 13.5.1（`zelos` 渲染器，积木预览）+ 官方插件 `@blockly/field-colour`
- Monaco Editor（函数代码编辑）
- 构建要求 Node.js 22+（Blockly 13 的最低要求）

Blockly 13 约定：使用命名空间导入 `import * as Blockly from 'blockly'`（没有默认导出）；颜色字段由 `@blockly/field-colour` 提供；对齐使用 `Blockly.inputs.Align`；`FieldImage` 使用 13 的构造签名；不引入 `blockly/javascript` 生成器（导出由项目自己生成）。

### 目录结构

```
src/
├── main.tsx                      # React 入口
├── App.tsx                       # 工作台布局与三栏装配
├── index.css                     # 全局基础样式
├── vite-env.d.ts                 # Vite 客户端类型
├── app/
│   └── theme.ts                  # 主题生成、深浅色持久化
├── shared/
│   ├── i18n/
│   │   ├── LanguageContext.tsx   # 语言上下文与 t()
│   │   └── locales/{zh-CN,en-US}.ts
│   ├── feedback/
│   │   └── FeedbackProvider.tsx  # 消息提示与 Promise 确认框
│   └── utils/color.ts            # 颜色亮度调整
└── features/
    ├── project/
    │   ├── types.ts              # 积木、元素、设置、项目状态类型
    │   ├── projectModel.ts       # 默认值、项目规范化、校验
    │   ├── projectReducer.ts     # 项目状态 reducer（唯一数据源）
    │   ├── useProject.ts         # 状态 + 操作 + 文件读写入口
    │   ├── projectIO.ts          # .ext 文件读写（File System Access API）
    │   ├── ProjectToolbar.tsx    # 顶栏
    │   └── ProjectSettingsDialog.tsx
    ├── blocks/
    │   ├── blockTypes.ts         # 积木类型元数据与元素类型清单
    │   ├── blockFactory.ts       # 元素默认值、参数提取、校验
    │   ├── BlockSidebar.tsx      # 左栏积木库
    │   ├── BlockSettings.tsx     # 中栏积木设置
    │   ├── ElementList.tsx       # 中栏元素列表与属性编辑
    │   ├── AddElementMenu.tsx    # 添加元素菜单
    │   └── blockly/
    │       ├── blockDefinition.ts# Blockly 13 积木注册与渲染
    │       └── BlockCanvas.tsx   # 通用预览组件
    └── code/
        ├── codeTemplate.ts       # 默认实现代码生成
        ├── generateExtension.ts  # 生成并下载扩展 JS
        └── CodePanel.tsx         # 右栏代码面板
```
```

### 数据流

```
用户操作
  -> useProject 暴露的 action
     -> projectReducer 更新 { settings, blocks, currentBlockId }
        -> 组件按状态重绘：预览 / 设置 / 元素 / 代码
        -> dirty = 当前内容与 savedSnapshot 比较
  保存/导出
     -> generateExtension.js 读取 settings + blocks 生成 JS
     -> projectIO.js 读写 .ext
```

约定：

- 状态只存在 `useProject` 的 reducer 中，子组件通过 props 调用 action，不直接改数据、不写全局变量。
- 积木预览与导出共用同一份积木模型，Blockly 类型注册集中在 `blockDefinition.ts`。
- 代码生成与界面解耦：`generateExtension.ts`、`codeTemplate.ts` 都是纯函数，方便测试。
- 文案统一走 `t()`，不在组件里硬编码。

## 5. 功能规划

> 详细任务拆解、涉及模块与验收标准见 [PLAN.md](PLAN.md)。

### 已有（MVP）

- 7 种积木类型、7 种元素类型。
- 三栏工作台：积木库、实时预览与设计、代码编辑同屏。
- 积木新建、切换、上下排序、删除（至少保留一个）。
- 元素增删、上下排序、属性编辑，含下拉选项编辑与默认值联动。
- 参数 ID 与操作码实时校验（为空、格式、重复）。
- 代码面板参数列表自动生成，可重置代码模板。
- `.ext` 保存 / 另存为 / 打开 / 新建，兼容旧版项目文件。
- 导出 Scratch 非沙盒扩展 `.js`，自动生成菜单、三色配色与图标常量。
- 中英文、深浅色主题，设置本地持久化。

### 下一步（P1）

- 非 Chromium 浏览器的文件打开/保存降级（`<input type="file">` + 下载）。
- 元素 ID / 操作码改名时提示同步更新代码中的参数声明（目前提供重置模板按钮）。
- `statement` 元素的完整支持：在 Blockly 渲染中按元素生成分支结构。
- 积木复制、项目级撤销/重做。
- 导出前集中校验并定位问题积木。

### 之后（P2）

- 扩展模板与示例积木库。
- 生成代码实时预览与语法检查。
- 窄屏布局进一步优化、键盘快捷键。

### 已知限制

- 文件读写依赖 File System Access API，Firefox / Safari 暂不可用。
- 扩展 ID 只允许英文字母，比 Scratch 规范更严格。
- 参数类型随元素类型自动生成，暂不支持手改。
- 修改元素后已有代码里的 `const xxx = args.xxx;` 不会自动改写，需要手动调整或重置模板。

## 6. 界面与交互规范

- 复用 MUI 组件，不重复造轮子；全局统一小圆角，不用大圆角、眩光、渐变。
- 颜色用主题 token（`text.primary`、`background.paper`、`divider` 等），深浅色都可读。
- 图标按钮必须有 Tooltip；空状态给出下一步提示（例如「点击添加元素…」）。
- 破坏性操作（删除积木、重置代码、新建/打开覆盖）必须二次确认。
- 状态反馈用顶部消息条，不弹系统 `alert`。

## 7. 开发规范

- 包管理器使用 `pnpm`。
- 每次修改独立提交，提交信息说明改动点。
- 注释写清楚意图即可，不写长难句和小作文。
- 不污染全局对象；模块只导出纯函数、组件和工具。
- 新增依赖/配置后先执行 `pnpm install`，提交 `pnpm-lock.yaml`。
- 类型检查用 `pnpm typecheck`，构建用 `pnpm build`（先 `tsc --noEmit` 再打包）。
- `online/` 是 GitHub Pages 的构建产物，发版前执行 `pnpm build` 再提交。

## 8. 文档维护

- `README.md` / `README_CN.md`：项目简介、快速开始、目录说明。
- `docs/PLAN.md`：里程碑、任务拆解、验收标准，并与项目 ToDo 对应。
- `docs/TODO.md`：当前阶段执行清单，完成一项勾一项。
- 本文档：设计、数据模型、布局、架构与原则，功能或结构变化时同步更新。
