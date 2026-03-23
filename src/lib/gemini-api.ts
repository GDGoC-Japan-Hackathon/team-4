import { cookies } from 'next/headers';
import { API_KEY_REQUIRED_MESSAGE } from './api-constants';

/** フォールバック用APIキー（ユーザーが未設定の場合に使用） */
export const FALLBACK_GEMINI_API_KEY = 'AIzaSyAUBjTQdrunW6Sz1qBZU7I0-16BL67s-xM';

export { API_KEY_REQUIRED_MESSAGE };

export async function getApiKey(): Promise<{ key: string; isFallback: boolean }> {
  const cookieStore = await cookies();
  const userKey = cookieStore.get('gemini_api_key')?.value;
  if (userKey) return { key: userKey, isFallback: false };
  return { key: FALLBACK_GEMINI_API_KEY, isFallback: true };
}

/** APIキー無効・認証エラーかどうかを判定 */
export function isApiKeyError(err: unknown): boolean {
  const msg = String((err as any)?.message ?? '').toLowerCase();
  const status = (err as any)?.status ?? (err as any)?.code;
  if (status === 403 || status === 401 || status === 400) return true;
  return (
    msg.includes('api key') ||
    msg.includes('apikey') ||
    msg.includes('invalid') ||
    msg.includes('forbidden') ||
    msg.includes('unauthorized') ||
    msg.includes('permission denied') ||
    msg.includes('quota') ||
    msg.includes('403') ||
    msg.includes('401')
  );
}
