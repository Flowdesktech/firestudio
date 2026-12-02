import { useCallback, useEffect, useRef, useState } from 'react';
import { Document } from '../store/collectionSlice';

export interface TreeExpansion {
  expandedNodes: Record<string, boolean>;
  toggleNode: (path: string) => void;
}

/**
 * Tree expansion state for a collection tab. Redux replaces the `documents` array
 * on edits (updateDocument.fulfilled) and reloads (fetchDocuments.fulfilled), so
 * the root is only ensured once and user expansion is never reset.
 */
export function useTreeExpansion(documents: Document[], rootPath: string): TreeExpansion {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const initializedFor = useRef<string | null>(null);

  useEffect(() => {
    if (documents.length > 0 && initializedFor.current !== rootPath) {
      initializedFor.current = rootPath;
      setExpandedNodes((prev) => ({ ...prev, [rootPath]: true }));
    }
  }, [documents, rootPath]);

  const toggleNode = useCallback((path: string) => {
    setExpandedNodes((prev) => ({ ...prev, [path]: !prev[path] }));
  }, []);

  return { expandedNodes, toggleNode };
}
