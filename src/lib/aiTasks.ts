export const AI_TASK_EVENT = 'aiTaskUpdated';

export type AiTaskType = 'replying' | 'preReplying' | 'analyzing';

export function addAiTask(targetId: string, type: AiTaskType) {
  if (typeof window === 'undefined') return;
  const tasks = getAiTasks();
  if (tasks.some(t => t.targetId === targetId && t.type === type)) return;
  tasks.push({ targetId, type });
  sessionStorage.setItem('aiTasks', JSON.stringify(tasks));
  window.dispatchEvent(new Event(AI_TASK_EVENT));
}

export function removeAiTask(targetId: string, type: AiTaskType) {
  if (typeof window === 'undefined') return;
  let tasks = getAiTasks();
  tasks = tasks.filter(t => !(t.targetId === targetId && t.type === type));
  sessionStorage.setItem('aiTasks', JSON.stringify(tasks));
  window.dispatchEvent(new Event(AI_TASK_EVENT));
}

export function getAiTasks(): { targetId: string, type: string }[] {
  if (typeof window === 'undefined') return [];
  const saved = sessionStorage.getItem('aiTasks');
  return saved ? JSON.parse(saved) : [];
}

export function hasAiTask(targetId: string, type: AiTaskType): boolean {
  return getAiTasks().some(t => t.targetId === targetId && t.type === type);
}
