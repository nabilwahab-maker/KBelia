import { useCallback, useEffect, useState } from 'react';

export type BookmarkCategory = 'grants' | 'events' | 'b2b';

export interface BookmarkStore {
  grants: string[];
  events: string[];
  b2b: string[];
}

const EMPTY_BOOKMARKS: BookmarkStore = {
  grants: [],
  events: [],
  b2b: []
};

const BOOKMARK_SYNC_EVENT = 'kbelia_bookmarks_updated';

const getStorageKey = (userId?: string | null): string => {
  const safeUid = (userId || '').trim() || 'guest';
  return `kbelia_bookmarks_v1_${safeUid}`;
};

const readBookmarksFromStorage = (userId?: string | null): BookmarkStore => {
  if (typeof window === 'undefined') return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return EMPTY_BOOKMARKS;
    const parsed = JSON.parse(raw) as Partial<BookmarkStore>;
    return {
      grants: Array.isArray(parsed.grants) ? Array.from(new Set(parsed.grants.filter((x) => typeof x === 'string'))) : [],
      events: Array.isArray(parsed.events) ? Array.from(new Set(parsed.events.filter((x) => typeof x === 'string'))) : [],
      b2b: Array.isArray(parsed.b2b) ? Array.from(new Set(parsed.b2b.filter((x) => typeof x === 'string'))) : []
    };
  } catch {
    return EMPTY_BOOKMARKS;
  }
};

const writeBookmarksToStorage = (userId: string | null | undefined, next: BookmarkStore): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
    window.dispatchEvent(
      new CustomEvent(BOOKMARK_SYNC_EVENT, {
        detail: { key: getStorageKey(userId), data: next }
      })
    );
  } catch {
    // Gracefully ignore storage quota / privacy mode restrictions
  }
};

export function useBookmarks(userId?: string | null) {
  const [bookmarks, setBookmarks] = useState<BookmarkStore>(() => readBookmarksFromStorage(userId));

  useEffect(() => {
    setBookmarks(readBookmarksFromStorage(userId));
  }, [userId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const targetKey = getStorageKey(userId);

    const handleCustomSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; data?: BookmarkStore }>).detail;
      if (detail?.key === targetKey && detail.data) {
        setBookmarks(detail.data);
      }
    };

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === targetKey) {
        setBookmarks(readBookmarksFromStorage(userId));
      }
    };

    window.addEventListener(BOOKMARK_SYNC_EVENT, handleCustomSync as EventListener);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(BOOKMARK_SYNC_EVENT, handleCustomSync as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, [userId]);

  const isBookmarked = useCallback(
    (category: BookmarkCategory, id: string): boolean => {
      if (!id) return false;
      return bookmarks[category].includes(id);
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (category: BookmarkCategory, id: string): boolean => {
      if (!id) return false;
      let added = false;
      setBookmarks((prev) => {
        const exists = prev[category].includes(id);
        added = !exists;
        const nextList = exists
          ? prev[category].filter((item) => item !== id)
          : [id, ...prev[category]];
        const nextStore: BookmarkStore = {
          ...prev,
          [category]: nextList
        };
        writeBookmarksToStorage(userId, nextStore);
        return nextStore;
      });
      return added;
    },
    [userId]
  );

  const totalCount = bookmarks.grants.length + bookmarks.events.length + bookmarks.b2b.length;

  return {
    bookmarks,
    totalCount,
    isBookmarked,
    toggleBookmark
  };
}
