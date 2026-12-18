# Extendustry 执行清单

按 [DESIGN.md](DESIGN.md) 与 [PLAN.md](PLAN.md) 执行。当前阶段先把技术栈统一到 **TypeScript + Blockly 13**，对应 PLAN 的基线升级，T1–T8 功能任务在此之后推进。

## A. 技术栈升级（已完成）

- [x] A1 依赖与包管理
  - [x] `blockly` 升级到 `^13.5.1`
  - [x] 增加官方插件 `@blockly/field-colour`（13 已移除核心颜色字段）
  - [x] 增加 `typescript`、`@types/react`、`@types/react-dom`
  - [x] `package.json` 声明允许 `esbuild` 构建，提交 `pnpm-lock.yaml`
  - [x] 移除 npm 时代的 `package-lock.json`
- [x] A2 工程配置
  - [x] 新增 `tsconfig.json`（strict、`moduleResolution: bundler`、`noEmit`）
  - [x] `vite.config.js` 改为 `vite.config.ts`，移除 `blockly/javascript` 分块
  - [x] 入口改 `src/main.tsx`，加入 `vite-env.d.ts`
  - [x] `build` 先执行 `tsc --noEmit`，新增 `typecheck` 脚本
- [x] A3 领域类型与状态层
  - [x] 新增 `src/features/project/types.ts` 定义积木、元素、设置、项目文件、状态
  - [x] 迁移 `projectModel`、`projectReducer`、`projectIO`、`useProject` 为 TS
- [x] A4 Blockly 13 适配
  - [x] 使用命名空间导入 `import * as Blockly from 'blockly'`
  - [x] 颜色字段改用 `@blockly/field-colour` 的 `FieldColour`
  - [x] `ALIGN_RIGHT` 改为 `Blockly.inputs.Align.RIGHT`
  - [x] 按 13 的签名传入 `FieldImage` 构造参数
  - [x] 移除无用的 `blockly/javascript` 导入与分块
- [x] A5 其余源码 TS 化
  - [x] `shared/`：国际化、消息反馈、颜色工具
  - [x] `features/blocks/`：积木库、设置、元素编辑、Blockly 画布
  - [x] `features/code/`：代码模板、扩展生成、代码面板
  - [x] `features/project/`：顶栏、设定对话框
  - [x] `App.tsx`、`main.tsx`、`app/theme.ts`
- [x] A6 验证与文档
  - [x] `tsc --noEmit` 无错误
  - [x] `vite build` 成功，`online/` 更新
  - [x] DESIGN / README 技术栈与目录说明同步
  - [x] 清理旧 JS/JSX 文件，按规范提交

## B. 功能任务（见 PLAN.md）

- [x] T1 非 Chromium 浏览器文件读写降级
- [x] T2 改名时同步代码声明
- [x] T3 statement 元素完整支持
- [x] T4 积木复制与撤销/重做
- [x] T5 导出前集中校验并可定位问题
- [x] T6 模板与示例积木库
- [x] T7 生成代码预览与语法检查
- [x] T8 窄屏适配与快捷键

## 约束

- 只用 pnpm；不启动开发服务器，验证靠 `typecheck` 与 `build`。
- 每次修改独立提交，信息遵循 Conventional Commits。
- 不改变现有三栏布局与功能行为，只做语言与 Blockly 版本迁移。
