'use client';

import { useRef, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

type RichTextareaProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
  submitOnEnter?: boolean;
  onSubmit?: () => void;
};

function highlight(text: string) {
  let escaped = text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  const MENTION_PLACEHOLDER = '___MENTION___';
  const HASHTAG_PLACEHOLDER = '___HASHTAG___';
  
  escaped = escaped
    .replace(/@([\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g,
      MENTION_PLACEHOLDER + '$1' + MENTION_PLACEHOLDER);
  
  escaped = escaped
    .replace(/#([\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g,
      HASHTAG_PLACEHOLDER + '$1' + HASHTAG_PLACEHOLDER);
  
  escaped = escaped
    .replace(new RegExp(MENTION_PLACEHOLDER + '([^' + MENTION_PLACEHOLDER + ']+)' + MENTION_PLACEHOLDER, 'g'),
      '<span style="color:#06b6d4">@$1</span>')
    .replace(new RegExp(HASHTAG_PLACEHOLDER + '([^' + HASHTAG_PLACEHOLDER + ']+)' + HASHTAG_PLACEHOLDER, 'g'),
      '<span style="color:#16a34a">#$1</span>');
  
  return escaped;
}

export default function RichTextarea({
  value,
  onChange,
  placeholder,
  className,
  rows = 4,
  submitOnEnter = false,
  onSubmit,
}: RichTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const syncScroll = useCallback(() => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!submitOnEnter) return;
    if (event.key !== 'Enter' || event.shiftKey) return;

    const nativeEvent = event.nativeEvent as KeyboardEvent & { isComposing?: boolean; keyCode?: number };
    if (nativeEvent.isComposing || nativeEvent.keyCode === 229) return;

    event.preventDefault();
    onSubmit?.();
  };

  return (
    <div className="relative">
      <div
        ref={backdropRef}
        aria-hidden
        className={cn('pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words rounded-md border border-transparent px-3 py-2 text-sm', className)}
        dangerouslySetInnerHTML={{ __html: highlight(value) + '\n' }}
      />
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        onScroll={syncScroll}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={cn(
          'relative w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          className
        )}
        style={{ color: 'transparent', caretColor: 'currentColor' }}
      />
    </div>
  );
}
