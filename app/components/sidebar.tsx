'use client';

import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Plus, Search, Star, Trash2, Copy } from 'lucide-react';
import { WorkspacePage } from '../types';

interface SidebarProps {
  pages: WorkspacePage[];
  currentPageId: string;
  onSelectPage: (id: string) => void;
  onAddPage: () => void;
  onDeletePage: (id: string) => void;
  onDuplicatePage: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const Sidebar = ({
  pages,
  currentPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onDuplicatePage,
  onToggleFavorite
}: SidebarProps) => {
  const [query, setQuery] = useState('');

  const { favorites, regular } = useMemo(() => {
    const filtered = pages.filter((page) =>
      page.title.toLowerCase().includes(query.toLowerCase())
    );
    return {
      favorites: filtered.filter((page) => page.favorite),
      regular: filtered.filter((page) => !page.favorite)
    };
  }, [pages, query]);

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="workspace-pill">
          <span className="workspace-pill__emoji">🧠</span>
          <span className="workspace-pill__label">My Workspace</span>
        </div>
        <button className="sidebar__new" onClick={onAddPage} aria-label="Add page">
          <Plus size={18} />
        </button>
      </div>

      <div className="sidebar__search">
        <Search size={16} />
        <input
          placeholder="Search pages"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {favorites.length > 0 && (
        <div className="sidebar__section">
          <div className="sidebar__section-heading">Favorites</div>
          <nav className="sidebar__nav">
            {favorites.map((page) => (
              <SidebarItem
                key={page.id}
                page={page}
                isActive={page.id === currentPageId}
                onSelect={onSelectPage}
                onDelete={onDeletePage}
                onDuplicate={onDuplicatePage}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </nav>
        </div>
      )}

      <div className="sidebar__section">
        <div className="sidebar__section-heading">All pages</div>
        <nav className="sidebar__nav">
          {regular.map((page) => (
            <SidebarItem
              key={page.id}
              page={page}
              isActive={page.id === currentPageId}
              onSelect={onSelectPage}
              onDelete={onDeletePage}
              onDuplicate={onDuplicatePage}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
          {regular.length === 0 && favorites.length === 0 && (
            <p className="sidebar__empty">No pages yet. Create one to get started!</p>
          )}
        </nav>
      </div>
    </aside>
  );
};

interface SidebarItemProps {
  page: WorkspacePage;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

const SidebarItem = ({
  page,
  isActive,
  onSelect,
  onDelete,
  onDuplicate,
  onToggleFavorite
}: SidebarItemProps) => {
  const [isMenuOpen, setMenuOpen] = useState(false);

  return (
    <div className={clsx('sidebar-item', isActive && 'sidebar-item--active')}>
      <button className="sidebar-item__button" onClick={() => onSelect(page.id)}>
        <span className="sidebar-item__icon" aria-hidden>{page.icon}</span>
        <span className="sidebar-item__title">{page.title}</span>
      </button>
      <div className={clsx('sidebar-item__menu', isMenuOpen && 'sidebar-item__menu--open')}>
        <button
          className={clsx('sidebar-item__menu-trigger', isMenuOpen && 'sidebar-item__menu-trigger--active')}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle actions"
        >
          •••
        </button>
        {isMenuOpen && (
          <div className="sidebar-item__menu-content" role="menu">
            <button onClick={() => onDuplicate(page.id)} role="menuitem">
              <Copy size={14} /> Duplicate
            </button>
            <button onClick={() => onToggleFavorite(page.id)} role="menuitem">
              <Star size={14} /> {page.favorite ? 'Remove favorite' : 'Add to favorites'}
            </button>
            <button onClick={() => onDelete(page.id)} role="menuitem" className="danger">
              <Trash2 size={14} /> Delete page
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
