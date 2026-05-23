import jsPDF from "jspdf";
import { useStore } from "../store/useStore";
import React, { useState, useRef } from "react";
import { EditorSettingsModal } from "./EditorSettingsModal";
import {
  Menu,
  Save,
  SaveAll,
  FileDown,
  Printer,
  FileText,
  Settings,
  History,
  Download,
  BookText,
  Search,
} from "lucide-react";

export function Topbar() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const {
    files,
    activeFileId,
    isSidebarOpen,
    setSidebarOpen,
    isHistorySidebarOpen,
    setHistorySidebarOpen,
    updateFile,
    settings,
  } = useStore();

  const activeFile = files.find((f) => f.id === activeFileId);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle",
  );

  // Manually force a save action and give visual feedback.
  const handleManualSave = () => {
    if (!activeFile) return;
    setSaveStatus("saving");
    // Force a revision snapshot instantly on manual save
    updateFile(activeFile.id, { content: activeFile.content }, true);
    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 400); // Visual feedback delay
  };

  React.useEffect(() => {
    const onSavedFromEditor = () => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    };

    window.addEventListener("editor-saved-success", onSavedFromEditor);
    window.addEventListener("editor-save-as", handleDownloadAs);
    return () => {
      window.removeEventListener("editor-saved-success", onSavedFromEditor);
      window.removeEventListener("editor-save-as", handleDownloadAs);
    };
  }, [activeFile]);

  const handleDownloadAs = async () => {
    if (!activeFile) return;

    const fallbackDownload = () => {
      const newName =
        window.prompt("Download file as...", activeFile.name) ||
        activeFile.name;
      const blob = new Blob([activeFile.content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = newName;
      a.click();
      URL.revokeObjectURL(url);
    };

    try {
      if ("showSaveFilePicker" in window && window.self === window.top) {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: activeFile.name,
          types: [
            {
              description: "Text Files",
              accept: {
                "text/plain": [
                  ".txt",
                  ".md",
                  ".json",
                  ".js",
                  ".ts",
                  ".html",
                  ".css",
                  ".csv",
                ],
              },
            },
            {
              description: "All Files",
              accept: { "*/*": [] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(activeFile.content);
        await writable.close();
      } else {
        fallbackDownload();
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.warn("File picker access failed, falling back...", err);
        fallbackDownload();
      }
    }
  };

  const handleFindReplace = () => {
    window.dispatchEvent(new CustomEvent("editor-trigger-find"));
  };

  const handleExportPdf = () => {
    if (!activeFile) return;
    const doc = new jsPDF();
    doc.setFont("courier"); // Fixed-width ensures formatting remains somewhat intact
    doc.setFontSize(10);

    // Split text into lines that fit the page width
    // jsPDF coordinates are in mm. A4 is 210 x 297mm.
    const splitText = doc.splitTextToSize(activeFile.content, 180);
    doc.text(splitText, 15, 15);

    doc.save(`${activeFile.name.replace(/\.[^/.]+$/, "")}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="h-12 border-b border-[#e5e5e5] dark:border-[#333] bg-[#f3f3f3] dark:bg-[#333333] flex items-center justify-between px-3 print:hidden">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-[#444] text-gray-700 dark:text-gray-200 cursor-pointer"
            title="Toggle Sidebar (Ctrl/⌘+B)"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center px-3 gap-2">
            <BookText className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 tracking-tight">
              Draftext
            </span>
          </div>
        </div>

        {activeFile && (
          <div className="flex items-center gap-1 flex-1 min-w-0 px-2 sm:px-4">
            <div className="flex items-center min-w-0 flex-1 sm:flex-none">
              <input
                type="text"
                value={activeFile.name}
                onChange={(e) =>
                  updateFile(activeFile.id, { name: e.target.value })
                }
                className="bg-transparent text-sm font-medium text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-[#444] px-2 py-1 rounded focus:outline-none focus:bg-white dark:focus:bg-[#1e1e1e] border border-transparent focus:border-blue-400 w-full sm:max-w-[300px] truncate cursor-pointer focus:cursor-text"
              />
              {saveStatus === "saved" ? (
                <span className="text-xs text-green-600 dark:text-green-400 ml-2 animate-pulse flex-shrink-0">
                  Saved
                </span>
              ) : (
                <span
                  className={`text-[10px] sm:text-xs text-gray-500 ml-2 flex-shrink-0 ${settings.pauseHistory ? "text-blue-500 italic" : ""}`}
                >
                  {settings.pauseHistory
                    ? "Auto-Save Only (History Paused)"
                    : "Auto-Saved"}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={handleFindReplace}
            disabled={!activeFile}
            className="hidden sm:inline-flex p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            title="Find and Replace (Ctrl/⌘+F)"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("editor-manual-save"))
            }
            disabled={!activeFile}
            className="p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            title="Save (Ctrl/⌘+S)"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownloadAs}
            disabled={!activeFile}
            className="p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            title="Download As... (Ctrl/⌘+Shift+S)"
          >
            <Download className="w-4 h-4" />
          </button>
          <div className="hidden sm:block w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>
          <button
            onClick={handleExportPdf}
            disabled={!activeFile}
            className="hidden sm:inline-flex p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            title="Export to PDF"
          >
            <FileDown className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrint}
            disabled={!activeFile}
            className="hidden sm:inline-flex p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            title="Print File"
          >
            <Printer className="w-4 h-4" />
          </button>
          <div className="hidden sm:block w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>
          <button
            onClick={() => setHistorySidebarOpen(!isHistorySidebarOpen)}
            className={`p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] cursor-pointer ${isHistorySidebarOpen ? "bg-gray-200 dark:bg-[#444]" : ""}`}
            title="Revision History (Ctrl/⌘+Shift+H)"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#444] cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <EditorSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
