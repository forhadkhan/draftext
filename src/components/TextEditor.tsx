import React, { useRef, useEffect, useCallback } from "react";
import Editor, { useMonaco } from "@monaco-editor/react";
import { useStore } from "../store/useStore";
import { useTheme } from "../hooks/useTheme";

// Using a custom debounce to track user typing without excessive React re-renders or calls.
function useDebouncedSave(callback: (content: string) => void, delay: number) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  return useCallback(
    (content: string) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => callback(content), delay);
    },
    [callback, delay],
  );
}

export function TextEditor() {
  const { files, activeFileId, updateFile, settings } = useStore();
  const { isDark } = useTheme();
  const monaco = useMonaco();

  const activeFile = files.find((f) => f.id === activeFileId);
  const editorRef = useRef<any>(null);

  // Debounced auto-save function
  // We periodically register a revision snapshot if the user has stopped typing for longer (e.g. 5 secs),
  // but normal persistence happens much faster via the immediate onChange for robustness.
  const handleDebouncedRevision = useDebouncedSave((content: string) => {
    if (activeFileId) {
      updateFile(activeFileId, { content }, true); // true = request a revision
    }
  }, 5000);

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined || !activeFileId) return;

    // 1. Instantly update the main state (auto-save to IDB)
    // We don't register a new revision for every character stroke. We wait for debounced inactivity.
    updateFile(activeFileId, { content: value });

    // 2. Queue up a revision snapshot check
    handleDebouncedRevision(value);
  };

  const handleEditorDidMount = (editor: any, monacoInstance: any) => {
    editorRef.current = editor;

    // Add explicit save binding command (CMD/CTRL + S)
    editor.addCommand(
      monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS,
      () => {
        // Manual save trigger. We fetch the latest content explicitly.
        const currentVal = editor.getValue();
        if (activeFileId) {
          updateFile(activeFileId, { content: currentVal }, true); // snapshot revision
          window.dispatchEvent(new CustomEvent("editor-saved-success"));
        }
      },
    );
  };

  useEffect(() => {
    const handleFindEvent = () => {
      if (editorRef.current) {
        editorRef.current.trigger("keyboard", "actions.find", null);
      }
    };
    const handleManualSaveEvent = () => {
      if (editorRef.current && activeFileId) {
        const currentVal = editorRef.current.getValue();
        updateFile(activeFileId, { content: currentVal }, true);
        window.dispatchEvent(new CustomEvent("editor-saved-success"));
      }
    };
    window.addEventListener("editor-trigger-find", handleFindEvent);
    window.addEventListener("editor-manual-save", handleManualSaveEvent);
    return () => {
      window.removeEventListener("editor-trigger-find", handleFindEvent);
      window.removeEventListener("editor-manual-save", handleManualSaveEvent);
    };
  }, [activeFileId, updateFile]);

  if (!activeFile) {
    return (
      <div className="flex-1 h-full w-full flex flex-col items-center justify-center bg-white dark:bg-[#1e1e1e] text-gray-400 p-8">
        <div className="text-center mb-10 w-full max-w-4xl">
          <p className="text-xl font-medium text-gray-700 dark:text-gray-200">
            No file open
          </p>
          <p className="text-sm mt-3 text-gray-500">
            Select a file from the sidebar, create a new one, or drop a file
            here.
          </p>
        </div>

        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm text-gray-500 bg-gray-50 dark:bg-[#252526] p-8 rounded-xl border border-gray-100 dark:border-[#333]">
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">Save</span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + S
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Download As...
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + Shift + S
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Upload File
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + O
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">New File</span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Alt/⌥ + N
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Toggle Sidebar
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + B
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Find & Replace
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + F
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Revision History
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              Ctrl/⌘ + Shift + H
            </kbd>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-gray-600 dark:text-gray-400">
              Command Palette
            </span>{" "}
            <kbd className="font-mono bg-gray-200 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-[#444]">
              F1
            </kbd>
          </div>
        </div>
      </div>
    );
  }

  // Derive language roughly from extension for Monaco
  const getLanguage = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "js":
      case "jsx":
        return "javascript";
      case "ts":
      case "tsx":
        return "typescript";
      case "json":
        return "json";
      case "html":
        return "html";
      case "css":
        return "css";
      case "md":
      case "markdown":
        return "markdown";
      case "xml":
        return "xml";
      default:
        return "plaintext";
    }
  };

  return (
    <div className="flex-1 h-full w-full relative">
      {/* We use a tiny print wrapper for when the user hits 'Print' - purely visual output handling is better handled by `@media print` 
          but Monaco renders via canvas/complex DOM nodes that don't print well. The standard approach is injecting a printable container. */}
      <div className="hidden print:block print:w-full print:text-black print:bg-white whitespace-pre-wrap font-mono text-sm">
        {activeFile.content}
      </div>

      <div className="h-full w-full print:hidden">
        <Editor
          height="100%"
          language={getLanguage(activeFile.name)}
          theme={isDark ? "vs-dark" : "light"}
          // We set `value` but rely on `onChange` to drive purely. Monaco handles native undo.
          value={activeFile.content}
          // The `path` prop allows Monaco to maintain separate models/undo stacks per file!
          path={activeFile.id}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            wordWrap: settings.wordWrap,
            lineNumbers: settings.lineNumbers,
            fontSize: settings.fontSize,
            fontFamily: settings.fontFamily || undefined,
            minimap: { enabled: false },
            automaticLayout: true,
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            dragAndDrop: true,
            scrollbar: {
              useShadows: false,
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
          }}
          loading={
            <div className="flex w-full h-full items-center justify-center text-gray-400">
              Loading editor...
            </div>
          }
        />
      </div>
    </div>
  );
}
