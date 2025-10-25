'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/sidebar';
import { PageEditor } from './components/editor';
import { WorkspacePage } from './types';

const STORAGE_KEY = 'notion-clone-pages';

const createId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11);

const createTemplatePage = (): WorkspacePage => ({
  id: createId(),
  title: 'Blank page',
  icon: '📝',
  content: '<p>Start writing your ideas here...</p>',
  favorite: false,
  lastEdited: Date.now()
});

const DEFAULT_PAGES: WorkspacePage[] = [
  {
    id: createId(),
    title: 'Product Roadmap',
    icon: '🚀',
    content:
      '<h1>Welcome to your Notion-like workspace</h1><p>This demo recreates a focused writing experience with a Notion-inspired sidebar, toolbar, and editor. Use the toolbar to format text, add lists, or insert dividers.</p><h2>Quick tips</h2><ul><li>Click on the icon to change it.</li><li>Use the sidebar actions to duplicate or favorite a page.</li><li>All changes are saved locally to your browser.</li></ul><p>Happy writing! ✨</p>',
    favorite: true,
    lastEdited: Date.now() - 1000 * 60 * 45
  },
  {
    id: createId(),
    title: 'Team Meeting Notes',
    icon: '🧠',
    content:
      '<h2>Agenda</h2><ul><li>Wins of the week</li><li>Blockers</li><li>Upcoming launches</li></ul><h2>Action items</h2><ul><li>Assign sprint tasks</li><li>Finalize launch checklist</li><li>Share recap with team</li></ul>',
    favorite: false,
    lastEdited: Date.now() - 1000 * 60 * 60 * 24
  }
];

const loadPages = (): WorkspacePage[] => {
  if (typeof window === 'undefined') return DEFAULT_PAGES;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULT_PAGES;

  try {
    const parsed = JSON.parse(raw) as WorkspacePage[];
    return parsed.length > 0 ? parsed : DEFAULT_PAGES;
  } catch (error) {
    console.warn('Failed to parse pages from local storage', error);
    return DEFAULT_PAGES;
  }
};

export default function HomePage() {
  const [pages, setPages] = useState<WorkspacePage[]>(DEFAULT_PAGES);
  const [currentPageId, setCurrentPageId] = useState<string>(DEFAULT_PAGES[0]?.id ?? '');

  useEffect(() => {
    const saved = loadPages();
    setPages(saved);
    if (saved.length > 0) {
      setCurrentPageId(saved[0].id);
    } else {
      const page = createTemplatePage();
      setPages([page]);
      setCurrentPageId(page.id);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  }, [pages]);

  const currentPage = useMemo(
    () => pages.find((page) => page.id === currentPageId) ?? pages[0],
    [pages, currentPageId]
  );

  const updateCurrentPage = useCallback(
    (updates: Partial<WorkspacePage>) => {
      setPages((prev) =>
        prev.map((page) =>
          page.id === currentPage?.id ? { ...page, ...updates } : page
        )
      );
    },
    [currentPage?.id]
  );

  const addPage = useCallback(() => {
    const page = createTemplatePage();
    page.title = 'New page';
    setPages((prev) => [page, ...prev]);
    setCurrentPageId(page.id);
  }, []);

  const deletePage = useCallback((id: string) => {
    setPages((prev) => {
      const next = prev.filter((page) => page.id !== id);
      if (next.length === 0) {
        const fallback = createTemplatePage();
        setCurrentPageId(fallback.id);
        return [fallback];
      }
      if (id === currentPageId) {
        setCurrentPageId(next[0].id);
      }
      return next;
    });
  }, [currentPageId]);

  const duplicatePage = useCallback((id: string) => {
    setPages((prev) => {
      const page = prev.find((item) => item.id === id);
      if (!page) return prev;
      const duplicate: WorkspacePage = {
        ...page,
        id: createId(),
        title: `${page.title} (Copy)`,
        lastEdited: Date.now()
      };
      const index = prev.findIndex((item) => item.id === id);
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setPages((prev) =>
      prev.map((page) =>
        page.id === id
          ? { ...page, favorite: !page.favorite, lastEdited: Date.now() }
          : page
      )
    );
  }, []);

  if (!currentPage) {
    return null;
  }

  return (
    <div className="app-shell">
      <Sidebar
        pages={pages}
        currentPageId={currentPage.id}
        onSelectPage={setCurrentPageId}
        onAddPage={addPage}
        onDeletePage={deletePage}
        onDuplicatePage={duplicatePage}
        onToggleFavorite={toggleFavorite}
      />
      <PageEditor page={currentPage} onChange={updateCurrentPage} />
    </div>
  );
}
