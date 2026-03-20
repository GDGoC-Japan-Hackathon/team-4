import { cn } from '@/lib/utils';

type AiReplyLoadingProps = {
  isPreparing: boolean;
  preparingLabel: string;
  waitingLabel: string;
  className?: string;
};

export function AiReplyLoading({
  isPreparing,
  preparingLabel,
  waitingLabel,
  className,
}: AiReplyLoadingProps) {
  const stateClass = isPreparing ? 'ai-loading--preparing' : 'ai-loading--replying';

  return (
    <div
      className={cn('ai-loading', stateClass, className)}
      role="status"
      aria-live="polite"
    >
      <div className="ai-loading__dots" aria-hidden="true">
        <span className="ai-loading__dot" />
        <span className="ai-loading__dot" />
        <span className="ai-loading__dot" />
      </div>
      <span className="ai-loading__label">{isPreparing ? preparingLabel : waitingLabel}</span>
    </div>
  );
}
