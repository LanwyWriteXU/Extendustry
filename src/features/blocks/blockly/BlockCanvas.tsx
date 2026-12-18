import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import type { WorkspaceSvg } from 'blockly';
import type { Block } from '../../project/types';
import { createWorkspace, renderBlock } from './blockDefinition';

interface BlockCanvasProps {
  block: Block;
  color: string;
  height?: number;
  readOnly?: boolean;
  debounce?: number;
  scale?: number;
}

// 通用积木预览：主画布可交互，只读模式用于缩略图
function BlockCanvas({ block, color, height = 240, readOnly = false, debounce = 0, scale = 1 }: BlockCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<WorkspaceSvg | null>(null);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const workspace = createWorkspace(containerRef.current, { readOnly, scale });
    workspaceRef.current = workspace;

    return () => {
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, [readOnly, scale]);

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace || !block) return undefined;

    const render = () => renderBlock(workspace, block, color, { center: readOnly });

    if (debounce > 0) {
      const timer = setTimeout(render, debounce);
      return () => clearTimeout(timer);
    }

    render();
    return undefined;
  }, [block, color, readOnly, debounce]);

  return <Box ref={containerRef} sx={{ width: '100%', height, overflow: 'hidden' }} />;
}

export default BlockCanvas;
