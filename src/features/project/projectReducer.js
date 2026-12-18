import { DEFAULT_SETTINGS, createBlock } from './projectModel';

// 只比较项目内容，savedAt 不参与
export const snapshotOf = (settings, blocks) => JSON.stringify({ settings, blocks });

export const createInitialState = (t) => {
  const settings = { ...DEFAULT_SETTINGS };
  const blocks = [createBlock(t)];
  return {
    settings,
    blocks,
    currentBlockId: blocks[0].id,
    savedSnapshot: snapshotOf(settings, blocks),
  };
};

const updateCurrentBlock = (state, updater) => {
  const targetId = state.blocks.some((block) => block.id === state.currentBlockId)
    ? state.currentBlockId
    : state.blocks[0].id;

  return {
    ...state,
    blocks: state.blocks.map((block) => (block.id === targetId ? updater(block) : block)),
  };
};

export const projectReducer = (state, action) => {
  switch (action.type) {
    case 'project/load': {
      const { settings, blocks } = action;
      return {
        settings,
        blocks,
        currentBlockId: blocks[0].id,
        savedSnapshot: snapshotOf(settings, blocks),
      };
    }

    case 'project/saved':
      return { ...state, savedSnapshot: action.snapshot };

    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } };

    case 'block/add':
      return {
        ...state,
        blocks: [...state.blocks, action.block],
        currentBlockId: action.block.id,
      };

    case 'block/select':
      if (!state.blocks.some((block) => block.id === action.id)) return state;
      return { ...state, currentBlockId: action.id };

    case 'block/update':
      return updateCurrentBlock(state, (block) => ({
        ...block,
        ...action.patch,
        updatedAt: new Date().toISOString(),
      }));

    case 'block/delete': {
      if (state.blocks.length <= 1) return state;
      const blocks = state.blocks.filter((block) => block.id !== action.id);
      const currentBlockId = action.id === state.currentBlockId ? blocks[0].id : state.currentBlockId;
      return { ...state, blocks, currentBlockId };
    }

    case 'block/move': {
      const index = state.blocks.findIndex((block) => block.id === action.id);
      const target = index + action.offset;
      if (index < 0 || target < 0 || target >= state.blocks.length) return state;
      const blocks = [...state.blocks];
      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
      return { ...state, blocks };
    }

    case 'element/add':
      return updateCurrentBlock(state, (block) => ({
        ...block,
        elements: [...block.elements, action.element],
      }));

    case 'element/update':
      return updateCurrentBlock(state, (block) => ({
        ...block,
        elements: block.elements.map((element, index) =>
          index === action.index ? { ...element, ...action.patch } : element
        ),
      }));

    case 'element/move':
      return updateCurrentBlock(state, (block) => {
        if (action.from === action.to) return block;
        const elements = [...block.elements];
        const [moved] = elements.splice(action.from, 1);
        elements.splice(action.to, 0, moved);
        return { ...block, elements };
      });

    case 'element/remove':
      return updateCurrentBlock(state, (block) => ({
        ...block,
        elements: block.elements.filter((_, index) => index !== action.index),
      }));

    case 'element/reset':
      return updateCurrentBlock(state, (block) => ({
        ...block,
        elements: [{ id: 1, type: 'label', text: action.label }],
      }));

    default:
      return state;
  }
};
