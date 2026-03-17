import { useState, useEffect } from 'react';
import { AI_TASK_EVENT, getAiTasks, AiTaskType } from '@/lib/aiTasks';

export function useAiTasks() {
  const [tasks, setTasks] = useState<{ targetId: string, type: string }[]>([]);

  useEffect(() => {
    setTasks(getAiTasks());
    const handleUpdate = () => setTasks(getAiTasks());
    window.addEventListener(AI_TASK_EVENT, handleUpdate);
    return () => window.removeEventListener(AI_TASK_EVENT, handleUpdate);
  }, []);

  const hasTask = (targetId: string, type: AiTaskType) => {
    return tasks.some(t => t.targetId === targetId && t.type === type);
  };

  return { tasks, hasTask };
}
