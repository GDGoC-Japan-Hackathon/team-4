import { DiaryPost } from './types';

export const POSTS_UPDATED_EVENT = 'diaryPostsSync';

export function getStoredPosts(): DiaryPost[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem('diaryPosts');
  return saved ? JSON.parse(saved) : [];
}

export function saveStoredPosts(posts: DiaryPost[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('diaryPosts', JSON.stringify(posts));
  window.dispatchEvent(new Event(POSTS_UPDATED_EVENT));
}

export function updateStoredPost(postId: string, updater: (post: DiaryPost) => DiaryPost) {
  const posts = getStoredPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index !== -1) {
    posts[index] = updater(posts[index]);
    saveStoredPosts(posts);
  }
}

export function appendStoredPost(post: DiaryPost) {
  const posts = getStoredPosts();
  posts.unshift(post);
  saveStoredPosts(posts);
}
