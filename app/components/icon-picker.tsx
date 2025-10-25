'use client';

import { useEffect, useRef, useState } from 'react';

interface IconPickerProps {
  value: string;
  onChange: (emoji: string) => void;
}

const EMOJIS = [
  '📝',
  '📚',
  '✅',
  '🎯',
  '💡',
  '🚀',
  '🎵',
  '🧪',
  '🏃',
  '🌿',
  '📖',
  '🍱',
  '🧩',
  '🧠',
  '💼',
  '📈'
];

export const IconPicker = ({ value, onChange }: IconPickerProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClick);
    }

    return () => {
      document.removeEventListener('mousedown', handleClick);
    };
  }, [open]);

  return (
    <div className="icon-picker" ref={containerRef}>
      <button className="icon-picker__trigger" onClick={() => setOpen((prev) => !prev)}>
        <span className="icon-picker__emoji" aria-hidden>
          {value}
        </span>
        <span className="icon-picker__label">Change icon</span>
      </button>
      {open && (
        <div className="icon-picker__panel" role="menu">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              className="icon-picker__option"
              onClick={() => {
                onChange(emoji);
                setOpen(false);
              }}
              role="menuitem"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
