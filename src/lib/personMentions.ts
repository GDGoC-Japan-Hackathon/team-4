export function extractPersonMentions(text: string): string[] {
  const personMentionRegex = /@([\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)/g;
  const mentions = new Set<string>();
  let match;
  while ((match = personMentionRegex.exec(text)) !== null) {
    mentions.add(match[1]);
  }
  return Array.from(mentions);
}

export function getExistingPeople() {
  const stored = localStorage.getItem('personMentions');
  return stored ? JSON.parse(stored) : [];
}

export function savePeople(people: any[]) {
  localStorage.setItem('personMentions', JSON.stringify(people));
  window.dispatchEvent(new Event('personMentionsUpdated'));
}

export function findPersonByName(name: string, people: any[]) {
  return people.find((p: any) => p.name === name || p.aliases.includes(name));
}

export function addPersonMention(name: string, postId: string, mergeWithId?: string) {
  const people = getExistingPeople();
  
  if (mergeWithId) {
    const targetPerson = people.find((p: any) => p.id === mergeWithId);
    if (targetPerson) {
      if (!targetPerson.aliases.includes(name)) {
        targetPerson.aliases.push(name);
      }
      const post = JSON.parse(localStorage.getItem('diaryPosts') || '[]').find((p: any) => p.id === postId);
      if (post && !targetPerson.posts.find((p: any) => p.id === postId)) {
        targetPerson.posts.push(post);
      }
    }
  } else {
    const post = JSON.parse(localStorage.getItem('diaryPosts') || '[]').find((p: any) => p.id === postId);
    people.push({
      id: `person-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      aliases: [],
      posts: post ? [post] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  
  savePeople(people);
}
