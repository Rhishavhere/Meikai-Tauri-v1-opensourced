import { useState, useEffect, useCallback } from "react";
import { readTextFile, writeTextFile, exists, mkdir, BaseDirectory } from "@tauri-apps/plugin-fs";

export interface Bookmark {
  id: string;
  name: string;
  url: string;
  favicon?: string;
  starred?: boolean;
}

const BOOKMARKS_FILE = "bookmarks.json";

// Default bookmarks for first-time users (first 4 are starred for quick links)
const DEFAULT_BOOKMARKS: Bookmark[] = [
  { id: "1", name: "Google", url: "https://google.com", favicon: "https://www.google.com/s2/favicons?domain=google.com&sz=32", starred: true },
  { id: "2", name: "YouTube", url: "https://youtube.com", favicon: "https://www.google.com/s2/favicons?domain=youtube.com&sz=32", starred: true },
  { id: "3", name: "Netflix", url: "https://netflix.com", favicon: "https://www.google.com/s2/favicons?domain=netflix.com&sz=32", starred: true },
  { id: "4", name: "Twitter", url: "https://twitter.com", favicon: "https://www.google.com/s2/favicons?domain=twitter.com&sz=32", starred: false },
  { id: "5", name: "Reddit", url: "https://reddit.com", favicon: "https://www.google.com/s2/favicons?domain=reddit.com&sz=32", starred: false },
  { id: "6", name: "Pinterest", url: "https://pinterest.com", favicon: "https://www.google.com/s2/favicons?domain=pinterest.com&sz=32", starred: true },
  { id: "7", name: "Meikai", url: "https://meikai.rhishav.com", favicon: "https://www.google.com/s2/favicons?domain=meikai.rhishav.com&sz=32", starred: true },
  { id: "8", name: "Rhishav", url: "https://rhishav.com", favicon: "https://www.google.com/s2/favicons?domain=rhishav.com&sz=32", starred: true },
];

/** Extract domain from a URL and return a favicon URL using Google's favicon service */
function getFaviconUrl(url: string): string {
  try {
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    const domain = new URL(fullUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return "";
  }
}

async function loadBookmarksFromFile(): Promise<Bookmark[]> {
  try {
    const fileExists = await exists(BOOKMARKS_FILE, { baseDir: BaseDirectory.AppData });

    if (!fileExists) {
      await saveBookmarksToFile(DEFAULT_BOOKMARKS);
      return DEFAULT_BOOKMARKS;
    }

    const content = await readTextFile(BOOKMARKS_FILE, { baseDir: BaseDirectory.AppData });
    return JSON.parse(content);
  } catch (error) {
    console.error("Failed to load bookmarks from file:", error);
    return DEFAULT_BOOKMARKS;
  }
}

async function saveBookmarksToFile(bookmarks: Bookmark[]): Promise<void> {
  try {
    try {
      await writeTextFile(BOOKMARKS_FILE, JSON.stringify(bookmarks, null, 2), { baseDir: BaseDirectory.AppData });
    } catch {
      // Directory might not exist, try to create it
      await mkdir("", { baseDir: BaseDirectory.AppData, recursive: true });
      await writeTextFile(BOOKMARKS_FILE, JSON.stringify(bookmarks, null, 2), { baseDir: BaseDirectory.AppData });
    }
  } catch (err) {
    throw new Error(`Failed to save bookmarks: ${err}`);
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load bookmarks on mount
  useEffect(() => {
    loadBookmarksFromFile()
      .then((loaded) => {
        setBookmarks(loaded);
        setIsLoading(false);
      })
      .catch(() => {
        setError("Failed to load bookmarks. Your bookmarks may not be saved.");
        setIsLoading(false);
      });
  }, []);

  // Save to file whenever bookmarks change (after initial load)
  useEffect(() => {
    if (!isLoading) {
      saveBookmarksToFile(bookmarks).catch(() => {
        setError("Failed to save bookmarks. Changes may not persist.");
      });
    }
  }, [bookmarks, isLoading]);

  const addBookmark = useCallback((name: string, url: string, starred: boolean = false) => {
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    const newBookmark: Bookmark = {
      id: Date.now().toString(),
      name,
      url: fullUrl,
      favicon: getFaviconUrl(fullUrl),
      starred,
    };
    setBookmarks((prev) => [...prev, newBookmark]);
  }, []);

  const editBookmark = useCallback((id: string, name: string, url: string) => {
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    setBookmarks((prev) =>
      prev.map((bookmark) =>
        bookmark.id === id
          ? { ...bookmark, name, url: fullUrl, favicon: getFaviconUrl(fullUrl) }
          : bookmark
      )
    );
  }, []);

  const deleteBookmark = useCallback((id: string) => {
    setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== id));
  }, []);

  const toggleStar = useCallback((id: string) => {
    setBookmarks((prev) =>
      prev.map((bookmark) =>
        bookmark.id === id
          ? { ...bookmark, starred: !bookmark.starred }
          : bookmark
      )
    );
  }, []);

  const clearAllBookmarks = useCallback(() => {
    setBookmarks([]);
  }, []);

  const importBookmarks = useCallback((imported: Bookmark[]) => {
    setBookmarks((prev) => {
      const existingUrls = new Set(prev.map(b => b.url));
      const newBookmarks = imported.filter(b => !existingUrls.has(b.url));
      return [...prev, ...newBookmarks.map(b => ({
        ...b,
        // Fetch favicon if not already present
        favicon: b.favicon || getFaviconUrl(b.url),
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
      }))];
    });
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Get only starred bookmarks for quick links
  const starredBookmarks = bookmarks.filter((b) => b.starred);

  return {
    bookmarks,
    starredBookmarks,
    isLoading,
    error,
    clearError,
    addBookmark,
    editBookmark,
    deleteBookmark,
    toggleStar,
    clearAllBookmarks,
    importBookmarks,
  };
}

export default useBookmarks;