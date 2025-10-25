'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import clsx from 'clsx';
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  Minus,
  Redo2,
  Strikethrough,
  Type,
  Underline,
  Undo2
} from 'lucide-react';
import { WorkspacePage } from '../types';
import { formatRelativeTime } from '../utils/date';
import { IconPicker } from './icon-picker';

interface PageEditorProps {
  page: WorkspacePage;
  onChange: (updates: Partial<WorkspacePage>) => void;
}

const TOOLBAR_ACTIONS = [
  { icon: Bold, label: 'Bold', command: 'bold' },
  { icon: Italic, label: 'Italic', command: 'italic' },
  { icon: Underline, label: 'Underline', command: 'underline' },
  { icon: Strikethrough, label: 'Strike', command: 'strikeThrough' },
  { icon: Heading1, label: 'Heading 1', command: 'formatBlock', value: 'h1' },
  { icon: Heading2, label: 'Heading 2', command: 'formatBlock', value: 'h2' },
  { icon: Type, label: 'Paragraph', command: 'formatBlock', value: 'p' },
  { icon: List, label: 'Bullet List', command: 'insertUnorderedList' },
  { icon: Minus, label: 'Divider', command: 'insertHorizontalRule' }
];

export const PageEditor = ({ page, onChange }: PageEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML === page.content) return;
    editorRef.current.innerHTML = page.content || '';
  }, [page.content]);

  const execCommand = useCallback((command: string, value?: string) => {
    editorRef.current?.focus();
    const succeeded = document.execCommand(command, false, value);
    if (!succeeded && command === 'formatBlock' && value) {
      document.execCommand('formatBlock', false, value);
    }
  }, []);

  const handleInput = useCallback(() => {
    const nextContent = editorRef.current?.innerHTML ?? '';
    onChange({ content: nextContent, lastEdited: Date.now() });
  }, [onChange]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'b') {
        event.preventDefault();
        execCommand('bold');
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'i') {
        event.preventDefault();
        execCommand('italic');
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'u') {
        event.preventDefault();
        execCommand('underline');
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'z') {
        event.preventDefault();
        execCommand(event.shiftKey ? 'redo' : 'undo');
      }
    },
    [execCommand]
  );

  return (
    <div className="editor" role="main">
      <div className="editor__top">
        <div className="editor__breadcrumbs">
          <span>My Workspace</span>
          <span className="editor__breadcrumbs-separator">/</span>
          <span>{page.title || 'Untitled'}</span>
        </div>
        <div className="editor__meta">Last edited {formatRelativeTime(page.lastEdited)}</div>
      </div>

      <div className="editor__toolbar">
        <div className="editor__toolbar-group">
          {TOOLBAR_ACTIONS.map(({ icon: Icon, label, command, value }) => (
            <button
              key={label}
              onClick={() => execCommand(command, value)}
              type="button"
              aria-label={label}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
        <div className="editor__toolbar-group">
          <button onClick={() => execCommand('undo')} aria-label="Undo" type="button">
            <Undo2 size={16} />
          </button>
          <button onClick={() => execCommand('redo')} aria-label="Redo" type="button">
            <Redo2 size={16} />
          </button>
        </div>
      </div>

      <div className="editor__hero">
        <IconPicker value={page.icon} onChange={(emoji) => onChange({ icon: emoji })} />
        <input
          value={page.title}
          onChange={(event) => onChange({ title: event.target.value, lastEdited: Date.now() })}
          placeholder="Untitled"
          className="editor__title"
        />
        <p className="editor__subtitle">Write, organize, and share your ideas in a Notion-inspired workspace.</p>
      </div>

      <div
        className={clsx('editor__content', isFocused && 'editor__content--focused')}
        contentEditable
        ref={editorRef}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        suppressContentEditableWarning
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="Document editor"
      />
    </div>
  );
};
