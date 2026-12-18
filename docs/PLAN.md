# Extendustry 实施计划

配套 [DESIGN.md](DESIGN.md)，本文档把后续路线拆成可执行、可验收的任务，并同步到 WorkBuddy 项目 ToDo。

## 当前基线

- 版本：`0.1.0`，项目文件格式 `.ext` v2。
- 技术栈：TypeScript 5（strict）+ React 18 + Vite 4 + MUI v7 + Blockly 13.5.1（`@blockly/field-colour`）+ Monaco；Node.js 22+。
- 已完成：三栏工作台、7 种积木类型、7 种元素类型、Blockly 实时预览、Monaco 代码编辑、积木库管理、`.ext` 读写（兼容 v1）、扩展 JS 导出、中英文、深浅色主题。
- 构建：`pnpm build` 输出到 `online/`，GitHub Pages 使用该目录。
- 约定：只跑语法检查/构建命令，不启动开发服务器；每次修改写清楚后单独提交。

## 里程碑

| 里程碑 | 目标 | 包含任务 |
| --- | --- | --- |
| v0.2 可靠性 | 浏览器兼容、改动不丢、导出前有把关 | T1 – T5 |
| v0.3 效率 | 更快搭扩展、结果可见 | T6 – T8 |

## v0.2 可靠性

### T1 非 Chromium 浏览器文件读写降级

- **目标**：Firefox / Safari 也能打开、保存 `.ext`。
- **要点**：
  - `features/project/projectIO.ts` 保留 File System Access API 路径，新增 `<input type="file">` 打开与 Blob 下载保存的降级实现。
  - `features/project/useProject.ts` 通过能力检测选择实现，不再直接提示不支持。
  - 降级保存后清掉 `fileHandleRef`，下次保存仍按另存为处理。
- **涉及**：`projectIO.ts`、`useProject.ts`
- **验收**：Chromium 行为不变；Firefox 可打开 `.ext`、保存出 `.ext` 文件，内容可被重新打开。

### T2 改名时同步代码声明

- **目标**：修改元素 ID 或操作码后，已有实现代码不失效。
- **要点**：
  - `blockFactory.ts` 提供纯函数，重写代码中的 `const 旧ID = args.旧ID;` 与首行方法名。
  - `ElementList.tsx` 在元素 ID 失焦变更时调用；`BlockSettings.tsx` 在操作码失焦变更时调用。
  - 只替换匹配到的声明，其余自定义代码保持原样。
- **涉及**：`blockFactory.ts`、`ElementList.tsx`、`BlockSettings.tsx`、`projectReducer.ts`
- **验收**：改 ID/操作码后参数声明同步；自定义逻辑不被改动；重置模板仍然可用。

### T3 statement 元素完整支持

- **目标**：`CONDITIONAL` 的分支由元素列表决定，而不是只靠 `branchCount`。
- **要点**：
  - `statement` 元素支持在 `CONDITIONAL` 中添加、排序、删除。
  - `blockDefinition.ts` 按 `statement` 位置生成分支输入，保留旧数据 `branchCount` 回退。
  - 导出文本与分支定义和预览保持一致。
- **涉及**：`blockTypes.js`、`blockFactory.ts`、`blockDefinition.ts`、`ElementList.tsx`、`generateExtension.ts`
- **验收**：2 分支、3 分支的条件积木预览与导出定义一致；只有 `branchCount` 的旧积木仍能正常渲染。

### T4 积木复制与撤销/重做

- **目标**：搭积木更快，误操作可撤回。
- **要点**：
  - `projectReducer.ts` 增加积木复制动作：新 id、opcode 自动加后缀并保证不重复。
  - 用历史栈保存 `settings + blocks` 快照，提供撤销/重做；连续输入合并为一步。
  - 顶栏加撤销/重做按钮（带 Tooltip，禁用态明确）。
- **涉及**：`projectReducer.ts`、`useProject.ts`、`BlockSidebar.jsx`、`ProjectToolbar.tsx`
- **验收**：复制出的积木元素和代码完整；撤销/重做覆盖新增、删除、排序、文本编辑；未保存标记随历史状态正确变化。

### T5 导出前集中校验

- **目标**：导出前把问题列清楚，并能定位到具体积木。
- **要点**：
  - 新增纯函数校验入口：扩展名称/ID、opcode 为空/非法/重复、元素 ID 为空/非法/重复、操作码与函数名冲突。
  - 导出时若存在问题，弹出问题列表，点击条目切换到对应积木并展开元素。
  - 校验逻辑与现有行内校验共用同一实现，避免两套规则。
- **涉及**：`projectModel.ts`、`blockFactory.ts`、`generateExtension.ts`、`useProject.ts`、新增校验对话框组件
- **验收**：每类问题都能被列出并定位；修复后可正常导出；无问题时导出流程不变。

## v0.3 效率

### T6 模板与示例积木库

- **目标**：第一次打开也能快速做出可用扩展。
- **要点**：
  - `shared/templates/` 维护 JSON 模板（如计数器、显示文本、随机数）。
  - 建立扩展时可选模板；积木库提供示例积木一键加入。
- **验收**：任选模板能直接导出并加载；模板数据不进入项目快照导致误标未保存。

### T7 生成代码预览与语法检查

- **目标**：导出前就能看到最终 JS。
- **要点**：
  - 复用 `generateExtension.ts` 结果，新增只读代码预览（Monaco 只读）。
  - 用 `new Function` 做语法检查，只报告行号与错误信息。
- **验收**：预览内容与导出文件一致；语法错误能指出位置；不执行用户代码。

### T8 窄屏与操作效率

- **目标**：小屏可用，高频操作更快。
- **要点**：
  - 窄屏下左栏改为可折叠抽屉，代码面板改为上下布局。
  - 常用快捷键：保存、撤销、重做、新建积木；界面给出快捷键提示。
- **验收**：1280 宽及以下无横向滚动；快捷键与按钮行为一致。

## 风险与依赖

- File System Access 降级方案与 Chromium 句柄路径需分支测试，避免互相影响。
- 撤销/重做历史栈要限制长度，防止大项目占用内存。
- 生成代码语法检查仅能发现语法问题，业务问题仍靠用户自行在 Scratch 中验证。
