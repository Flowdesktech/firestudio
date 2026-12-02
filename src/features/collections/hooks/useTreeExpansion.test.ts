import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Document } from '../store/collectionSlice';
import { useTreeExpansion } from './useTreeExpansion';

it('keeps expanded nodes across edits, reloads and manual collapse', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  let expandedNodes: Record<string, boolean> = {};
  let toggleNode: (path: string) => void = () => {};

  const Harness = ({ documents }: { documents: Document[] }) => {
    const expansion = useTreeExpansion(documents, 'users');
    expandedNodes = expansion.expandedNodes;
    toggleNode = expansion.toggleNode;
    return null;
  };

  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const doc = (name: string): Document => ({ id: 'doc-1', data: { name } });
  const render = (documents: Document[]) =>
    act(async () => {
      root.render(React.createElement(Harness, { documents }));
    });

  try {
    await render([]);
    expect(expandedNodes).toEqual({});

    // First load expands the root collection once.
    await render([doc('before')]);
    expect(expandedNodes).toEqual({ users: true });

    await act(async () => toggleNode('users/doc-1'));
    expect(expandedNodes).toEqual({ users: true, 'users/doc-1': true });

    // Edit: redux merges document data into a new array.
    const edited = [doc('after')];
    await render(edited);
    expect(expandedNodes).toEqual({ users: true, 'users/doc-1': true });

    // Reload: fetchDocuments replaces the array with another new reference.
    const afterEdit = expandedNodes;
    await render([...edited]);
    expect(expandedNodes).toBe(afterEdit);

    // A node collapsed by the user is not reopened by later document updates.
    await act(async () => toggleNode('users/doc-1'));
    expect(expandedNodes['users/doc-1']).toBe(false);
    await render([...edited]);
    expect(expandedNodes['users/doc-1']).toBe(false);

    // Collapsing the root itself is also respected on later updates.
    await act(async () => toggleNode('users'));
    expect(expandedNodes['users']).toBe(false);
    await render([...edited]);
    expect(expandedNodes['users']).toBe(false);
  } finally {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});
