import type { ArchiveEntry } from '../types/atlas';

const ARCHIVE_STORAGE_KEY = 'tsahim_tuuh_user_archive_v1';
const BOOKMARKS_STORAGE_KEY = 'tsahim_tuuh_bookmarks_v1';
const HISTORY_NOTES_KEY = 'tsahim_tuuh_aimag_notes_v1';

/**
 * Storage repository abstraction designed so localStorage can be swapped
 * cleanly with Firebase Firestore collections in future phases.
 */
export function loadUserArchiveEntries(): ArchiveEntry[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserArchiveEntries(entries: ArchiveEntry[]): void {
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Handle storage quota gracefully
  }
}

export function upsertUserArchiveEntry(
  current: ArchiveEntry[],
  entry: ArchiveEntry
): ArchiveEntry[] {
  const exists = current.some((item) => item.id === entry.id);
  const next = exists
    ? current.map((item) => (item.id === entry.id ? entry : item))
    : [entry, ...current];
  saveUserArchiveEntries(next);
  return next;
}

export function removeUserArchiveEntry(current: ArchiveEntry[], id: string): ArchiveEntry[] {
  const next = current.filter((item) => item.id !== id);
  saveUserArchiveEntries(next);
  return next;
}

export function loadBookmarkedAimags(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return ['MN-039', 'MN-055'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarkedAimags(ids: string[]): void {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadAimagNotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(HISTORY_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAimagNote(aimagId: string, note: string): Record<string, string> {
  const current = loadAimagNotes();
  const next = { ...current, [aimagId]: note };
  if (!note.trim()) {
    delete next[aimagId];
  }
  try {
    localStorage.setItem(HISTORY_NOTES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
