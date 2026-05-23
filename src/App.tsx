import React, { useEffect, useState } from "react";
import { useStore } from "./store/useStore";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { TextEditor } from "./components/TextEditor";
import { HistorySidebar } from "./components/HistorySidebar";

export default function App() {
  const { initStore, isInitialized } = useStore();
  const [dragActive, setDragActive] = useState(false);

  // Initialize the store on mount to load saved files and settings from local storage
  useEffect(() => {
    initStore();
  }, [initStore]);

  // Set up global event listeners for drag-and-drop file opening and keyboard shortcuts
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) {
        e.preventDefault();
        setDragActive(true);
      }
    };
    const handleDragLeave = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) {
        e.preventDefault();
        if (
          e.relatedTarget === null ||
          (e.target as HTMLElement).nodeName === "HTML"
        ) {
          setDragActive(false);
        }
      }
    };
    const handleDrop = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          Array.from(e.dataTransfer.files).forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (event) => {
              const content = event.target?.result as string;
              const state = useStore.getState();
              const currentActive = state.files.find(
                (f) => f.id === state.activeFileId,
              );

              if (
                index === 0 &&
                currentActive &&
                currentActive.content.trim() === ""
              ) {
                state.updateFile(
                  currentActive.id,
                  { name: file.name, content },
                  true,
                );
              } else {
                state.addFile({ name: file.name, content });
              }
            };
            reader.readAsText(file);
          });
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isModifier = e.ctrlKey || e.metaKey;
      if (isModifier) {
        if (e.key.toLowerCase() === "s" && e.shiftKey) {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("editor-save-as"));
        } else if (e.key.toLowerCase() === "s" && !e.shiftKey) {
          // Let text editor handle save, but we prevent default to stop browser save dialog if focus is outside editor
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("editor-manual-save"));
        } else if (e.key.toLowerCase() === "o") {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("editor-open-file"));
        } else if (e.key.toLowerCase() === "b") {
          e.preventDefault();
          useStore
            .getState()
            .setSidebarOpen(!useStore.getState().isSidebarOpen);
        } else if (e.key.toLowerCase() === "h" && e.shiftKey) {
          e.preventDefault();
          useStore
            .getState()
            .setHistorySidebarOpen(!useStore.getState().isHistorySidebarOpen);
        }
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        useStore.getState().addFile({});
      }
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!isInitialized) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-[#fafafa] dark:bg-[#1e1e1e]">
        <div className="animate-pulse flex items-center gap-2 text-gray-500">
          Loading offline workspace...
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-white dark:bg-[#1e1e1e] overflow-hidden text-gray-900 dark:text-gray-100 selection:bg-blue-200 dark:selection:bg-blue-900 transition-colors duration-150 print:w-auto print:h-auto print:overflow-visible print:block">
      {dragActive && (
        <div className="fixed inset-0 z-50 bg-blue-500/10 border-4 border-blue-500 border-dashed pointer-events-none flex items-center justify-center backdrop-blur-[2px]">
          <div className="bg-white dark:bg-[#252526] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3">
            <span className="text-xl font-medium text-blue-600 dark:text-blue-400">
              Drop files to open
            </span>
          </div>
        </div>
      )}
      <Topbar />
      <div className="flex flex-1 overflow-hidden relative print:block print:overflow-visible">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 w-full bg-white dark:bg-[#1e1e1e] print:h-auto print:overflow-visible print:block">
          <TextEditor />
        </main>
        <HistorySidebar />
      </div>
    </div>
  );
}
