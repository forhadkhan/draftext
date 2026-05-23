import React, { useRef, useState, useEffect } from "react";
import {
  FileText,
  Plus,
  X,
  Upload,
  Link as LinkIcon,
  Github,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { cn } from "../lib/utils";

export function Sidebar() {
  const {
    files,
    activeFileId,
    addFile,
    setActiveFile,
    deleteFile,
    isSidebarOpen,
    setSidebarOpen,
  } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  useEffect(() => {
    const handleOpenFile = () => {
      fileInputRef.current?.click();
    };
    window.addEventListener("editor-open-file", handleOpenFile);
    return () => window.removeEventListener("editor-open-file", handleOpenFile);
  }, []);

  if (!isSidebarOpen) return null;

  // Handles dragging or selecting local files to upload into the workspace
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    Array.from(uploadedFiles).forEach((file: File, index: number) => {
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

    // reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput) return;

    try {
      const response = await fetch(urlInput);
      if (!response.ok) throw new Error("Failed to fetch");
      const content = await response.text();
      const filename = urlInput.split("/").pop() || "downloaded.txt";
      addFile({ name: filename, content });
      setIsUrlInputOpen(false);
      setUrlInput("");
    } catch (err) {
      alert(
        "Failed to load file from URL. Ensure it is accessible and allows CORS.",
      );
    }
  };

  const handleAddDefaultFile = () => addFile({});

  return (
    <>
      <div
        className="md:hidden fixed inset-0 z-30 bg-black/20 dark:bg-black/40 backdrop-blur-sm print:hidden"
        onClick={() => setSidebarOpen(false)}
      />
      <div className="absolute md:relative z-40 w-64 border-r border-[#e5e5e5] dark:border-[#333] bg-[#fafafa] dark:bg-[#1e1e1e] flex flex-col h-full flex-shrink-0 shadow-2xl md:shadow-none transition-transform print:hidden">
        <div className="p-4 flex items-center justify-between font-medium text-sm border-b border-[#e5e5e5] dark:border-[#333] text-gray-800 dark:text-gray-200">
          <span>EXPLORER</span>
          <div className="flex gap-1">
            <button
              onClick={() => setIsUrlInputOpen(!isUrlInputOpen)}
              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
              title="Open from URL"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
              title="Upload File (Ctrl/⌘+O)"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={handleAddDefaultFile}
              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
              title="New File (Alt/⌥+N)"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <input
          type="file"
          multiple
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          accept=".txt,.md,.json,.js,.ts,.html,.css,.csv"
        />

        {isUrlInputOpen && (
          <form
            onSubmit={handleUrlSubmit}
            className="p-2 border-b border-[#e5e5e5] dark:border-[#333] bg-gray-100 dark:bg-[#252526]"
          >
            <input
              type="url"
              placeholder="https://example.com/file.txt"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full text-xs px-2 py-1.5 border border-gray-300 dark:border-[#444] rounded dark:bg-[#1e1e1e] dark:text-gray-200 outline-none focus:border-blue-500"
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <button
                type="submit"
                className="flex-1 text-xs bg-blue-600 text-white py-1 rounded hover:bg-blue-700 cursor-pointer"
              >
                Fetch
              </button>
              <button
                type="button"
                onClick={() => setIsUrlInputOpen(false)}
                className="flex-1 text-xs bg-gray-300 dark:bg-gray-600 dark:text-gray-200 py-1 rounded hover:bg-gray-400 dark:hover:bg-gray-500 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto pt-2">
          {files.length === 0 && (
            <div className="p-4 text-xs text-gray-500 text-center">
              No files open. Click + to create a new file, or drop files here.
            </div>
          )}
          {files.map((file) => (
            <div
              key={file.id}
              className={cn(
                "group flex items-center justify-between px-4 py-1.5 cursor-pointer text-sm text-gray-700 dark:text-gray-300",
                activeFileId === file.id
                  ? "bg-blue-100 dark:bg-[#37373d]"
                  : "hover:bg-gray-100 dark:hover:bg-[#2a2d2e]",
              )}
              onClick={() => setActiveFile(file.id)}
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <span className="truncate flex-1">{file.name}</span>
              </div>
              <button
                className={cn(
                  "p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-gray-300 dark:hover:bg-gray-600 cursor-pointer flex-shrink-0",
                  activeFileId === file.id && "opacity-100",
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFile(file.id);
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-[#e5e5e5] dark:border-[#333]">
          <a
            href="https://github.com/forhadkhan/draftext"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-[#252526] dark:hover:bg-[#333] border border-gray-300 dark:border-[#444] rounded transition-colors"
          >
            <Github className="w-4 h-4" />
            View Source
          </a>
        </div>
      </div>
    </>
  );
}
