export interface PersonaMemory {
  personaName: string;
  conversations: Array<{
    userContent: string;
    personaReply: string;
    timestamp: number;
  }>;
}

const STORAGE_KEY = 'persona_memories';
const MAX_MEMORIES_PER_PERSONA = 10;

export function getPersonaMemory(personaName: string): PersonaMemory {
  if (typeof window === 'undefined') return { personaName, conversations: [] };
  
  const stored = localStorage.getItem(STORAGE_KEY);
  const memories = stored ? JSON.parse(stored) : {};
  return memories[personaName] || { personaName, conversations: [] };
}

export function savePersonaMemory(personaName: string, userContent: string, personaReply: string): void {
  if (typeof window === 'undefined') return;
  
  const stored = localStorage.getItem(STORAGE_KEY);
  const memories = stored ? JSON.parse(stored) : {};
  
  if (!memories[personaName]) {
    memories[personaName] = { personaName, conversations: [] };
  }
  
  memories[personaName].conversations.push({
    userContent,
    personaReply,
    timestamp: Date.now(),
  });
  
  // Keep only recent memories
  if (memories[personaName].conversations.length > MAX_MEMORIES_PER_PERSONA) {
    memories[personaName].conversations = memories[personaName].conversations.slice(-MAX_MEMORIES_PER_PERSONA);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

export function getPersonaMemoryContext(personaName: string): string {
  const memory = getPersonaMemory(personaName);
  
  if (memory.conversations.length === 0) {
    return '';
  }
  
  const conversationHistory = memory.conversations
    .map(conv => `User: ${conv.userContent}\nYou: ${conv.personaReply}`)
    .join('\n\n');
  
  return `\nPast conversations with this user:\n${conversationHistory}\n`;
}

export function clearPersonaMemory(personaName?: string): void {
  if (typeof window === 'undefined') return;
  
  if (personaName) {
    const stored = localStorage.getItem(STORAGE_KEY);
    const memories = stored ? JSON.parse(stored) : {};
    delete memories[personaName];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}
