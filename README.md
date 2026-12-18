# Extendustry

A visual editor for Scratch extensions. Design blocks with live Blockly preview, write each block's implementation in a code editor, and export a ready-to-load extension file.

## Features

- 7 block types: command, reporter, boolean, event, hat, loop, conditional
- 7 element types: label, text, number, dropdown, colour, boolean, statement
- Three-column workbench: block library, live designer, and code editor side by side
- Real-time validation for opcode and element IDs
- Block library: create, switch, reorder, delete
- Monaco editor with parameters generated from block elements and a reset-template action
- Extension settings: name, ID, author, license, description, colour, icons
- `.ext` project files: new / open / save / save as, compatible with v1 projects
- Export a Scratch unsandboxed extension `.js`
- TypeScript (strict) + Blockly 13 + React 18 + Vite 4
- Chinese / English UI and light / dark theme

## Quick Start

Requires Node.js 22+ and pnpm.

```bash
pnpm install
pnpm dev      # start dev server
pnpm typecheck # tsc --noEmit
pnpm build     # typecheck then build to online/
pnpm preview  # preview the build
```

## Usage

1. Use the left sidebar to manage blocks; click a block to edit it.
2. In the middle column, set opcode / block type and add or reorder elements. The Blockly preview updates live.
3. In the right column, edit the block implementation; "Reset Template" regenerates parameter declarations from current elements.
4. Use Project Settings for name, ID, colour and icons.
5. Save the `.ext` project from File > Save Project, and export the extension from File > Export Extension.

## Project Structure

```
Extendustry/
├── src/
│   ├── App.jsx                  # workbench layout
│   ├── app/                     # theme
│   ├── shared/                  # i18n, feedback, utilities
│   └── features/
│       ├── project/             # state, reducer, file IO, toolbar, settings dialog
│       ├── blocks/              # block library, designer, elements, Blockly preview
│       └── code/                # code panel, template, extension generator
├── docs/DESIGN.md               # design, data model, architecture and roadmap
├── docs/PLAN.md                 # milestones and task breakdown
├── docs/TODO.md                 # current execution checklist
├── public/                      # static assets (Blockly media, titles, repeat icon)
├── online/                      # build output used by GitHub Pages
├── index.html
├── vite.config.js
└── package.json
```

## Documentation

- [docs/DESIGN.md](docs/DESIGN.md) — goals, data model, layout, architecture and conventions.
- [docs/PLAN.md](docs/PLAN.md) — milestones, task breakdown and acceptance criteria.
- [docs/TODO.md](docs/TODO.md) — current execution checklist.
- [README_CN.md](README_CN.md) — 中文说明。

## License

GNU General Public License v3.0
