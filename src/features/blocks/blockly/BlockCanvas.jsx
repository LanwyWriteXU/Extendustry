import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { createWorkspace, renderBlock } from './blockDefinition';

// 通用积木预览：主画布可交互，积木库缩略图只读
function BlockCanvas({ block, color, height = 240, readOnly = false, debounce = 0, scale = 1 }) {
  const containerRef = useRef(null);
  const workspaceRef = useRef(null);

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
    if (!workspaceRef.current || !block) return undefined;

    const render = () => renderBlock(workspaceRef.current, block, color, { center: readOnly });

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
