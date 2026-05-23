import { create } from "zustand";
import {
  EditorFile,
  EditorSettings,
  DEFAULT_SETTINGS,
  Revision,
} from "../types";
import { generateId } from "../lib/utils";
import {
  loadFilesFromDb,
  loadSettingsFromDb,
  loadActiveFileId,
  saveFilesToDb,
  saveSettingsToDb,
  saveActiveFileId,
} from "../lib/storage";

interface EditorState {
  files: EditorFile[];
  activeFileId: string | null;
  settings: EditorSettings;
  isSidebarOpen: boolean;
  isHistorySidebarOpen: boolean;
  isInitialized: boolean;

  // Actions
  initStore: () => Promise<void>;
  addFile: (file: Partial<EditorFile>) => void;
  updateFile: (
    id: string,
    updates: Partial<EditorFile>,
    registerRevision?: boolean,
  ) => void;
  deleteFile: (id: string) => void;
  setActiveFile: (id: string | null) => void;
  updateSettings: (updates: Partial<EditorSettings>) => void;
  clearHistory: (fileId: string) => void;
  setSidebarOpen: (isOpen: boolean) => void;
  setHistorySidebarOpen: (isOpen: boolean) => void;
  restoreRevision: (fileId: string, revisionId: string) => void;
}

export const useStore = create<EditorState>((set, get) => ({
  files: [],
  activeFileId: null,
  settings: DEFAULT_SETTINGS,
  isSidebarOpen:
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  isHistorySidebarOpen: false,
  isInitialized: false,

  initStore: async () => {
    try {
      const [dbFiles, dbSettings, dbActiveId] = await Promise.all([
        loadFilesFromDb(),
        loadSettingsFromDb(),
        loadActiveFileId(),
      ]);

      set({
        files:
          dbFiles.length > 0
            ? dbFiles
            : [
                {
                  id: generateId(),
                  name: "untitled.txt",
                  content: "",
                  lastModified: Date.now(),
                  revisions: [],
                },
              ],
        settings: { ...DEFAULT_SETTINGS, ...dbSettings },
        activeFileId: dbActiveId || (dbFiles.length > 0 ? dbFiles[0].id : null),
        isInitialized: true,
      });

      // If no active file but we have files, set it safely
      const state = get();
      if (!state.activeFileId && state.files.length > 0) {
        set({ activeFileId: state.files[0].id });
      }
    } catch (error) {
      console.error("Failed to load from IndexedDB", error);
      set({ isInitialized: true }); // ensure it loads even if DB fails
    }
  },

  addFile: (filePartial) => {
    const newFile: EditorFile = {
      id: generateId(),
      name: filePartial.name || "untitled.txt",
      content: filePartial.content || "",
      lastModified: Date.now(),
      revisions: [],
    };

    set((state) => {
      const newFiles = [...state.files, newFile];
      saveFilesToDb(newFiles);
      saveActiveFileId(newFile.id);
      return { files: newFiles, activeFileId: newFile.id };
    });
  },

  updateFile: (id, updates, registerRevision = false) => {
    set((state) => {
      const { settings } = state;
      const fileIndex = state.files.findIndex((f) => f.id === id);
      if (fileIndex === -1) return state;

      const file = state.files[fileIndex];
      let newRevisions = file.revisions;

      // Handle revisions when asked
      if (registerRevision && !settings.pauseHistory) {
        // Debounce revisions slightly conceptually: If the last revision was very recent, maybe group.
        // For simplicity, we just add it. It's triggered by manual save or debounced auto-save.
        const lastRevisionContent =
          newRevisions.length > 0
            ? newRevisions[newRevisions.length - 1].content
            : null;
        const targetContent =
          updates.content !== undefined ? updates.content : file.content;

        // Don't save identical consecutive revisions
        if (targetContent !== lastRevisionContent) {
          newRevisions = [
            ...newRevisions,
            { id: generateId(), timestamp: Date.now(), content: targetContent },
          ].slice(-50); // Keep last 50
        }
      }

      const updatedFile = {
        ...file,
        ...updates,
        revisions: newRevisions,
        lastModified: Date.now(),
      };

      const newFiles = [...state.files];
      newFiles[fileIndex] = updatedFile;

      saveFilesToDb(newFiles);
      return { files: newFiles };
    });
  },

  deleteFile: (id) => {
    set((state) => {
      const newFiles = state.files.filter((f) => f.id !== id);
      let nextActiveId = state.activeFileId;

      if (state.activeFileId === id) {
        nextActiveId =
          newFiles.length > 0 ? newFiles[newFiles.length - 1].id : null;
      }

      saveFilesToDb(newFiles);
      saveActiveFileId(nextActiveId);

      return { files: newFiles, activeFileId: nextActiveId };
    });
  },

  setActiveFile: (id) => {
    saveActiveFileId(id);
    set({ activeFileId: id });
  },

  updateSettings: (updates) => {
    set((state) => {
      const newSettings = { ...state.settings, ...updates };
      saveSettingsToDb(newSettings);
      return { settings: newSettings };
    });
  },

  clearHistory: (fileId) => {
    set((state) => {
      const newFiles = state.files.map((f) => {
        if (f.id === fileId) {
          return { ...f, revisions: [] };
        }
        return f;
      });
      saveFilesToDb(newFiles);
      return { files: newFiles };
    });
  },

  restoreRevision: (fileId, revisionId) => {
    set((state) => {
      const file = state.files.find((f) => f.id === fileId);
      if (!file) return state;

      const revision = file.revisions.find((r) => r.id === revisionId);
      if (!revision) return state;

      const newFiles = state.files.map((f) => {
        if (f.id === fileId) {
          return { ...f, content: revision.content, lastModified: Date.now() };
        }
        return f;
      });

      saveFilesToDb(newFiles);
      return { files: newFiles };
    });
  },

  setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
  setHistorySidebarOpen: (isOpen) => set({ isHistorySidebarOpen: isOpen }),
}));
