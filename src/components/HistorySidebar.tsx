import React, { useEffect, useState } from "react";
import { History, Trash2, Clock, Check, RefreshCcw } from "lucide-react";
import { useStore } from "../store/useStore";
import { formatDistanceToNow } from "date-fns";

export function HistorySidebar() {
  const {
    isHistorySidebarOpen,
    setHistorySidebarOpen,
    files,
    activeFileId,
    clearHistory,
    settings,
    updateSettings,
    restoreRevision,
  } = useStore();
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Ensure we continually re-evaluate timestamps (like '2 minutes ago') so they don't grow stale
  useEffect(() => {
    if (!isHistorySidebarOpen) return;
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, [isHistorySidebarOpen]);

  if (!isHistorySidebarOpen) return null;

  const activeFile = files.find((f) => f.id === activeFileId);
  if (!activeFile) return null;

  const sortedRevisions = [...activeFile.revisions].sort(
    (a, b) => b.timestamp - a.timestamp,
  );

  return (
    <>
      <div
        className="md:hidden fixed inset-0 z-30 bg-black/20 dark:bg-black/40 backdrop-blur-sm print:hidden"
        onClick={() => setHistorySidebarOpen(false)}
      />
      <div className="absolute right-0 md:relative z-40 w-72 border-l border-[#e5e5e5] dark:border-[#333] bg-[#fafafa] dark:bg-[#1e1e1e] flex flex-col h-full flex-shrink-0 shadow-2xl md:shadow-none transition-transform print:hidden">
        <div className="p-4 flex items-center justify-between font-medium text-sm border-b border-[#e5e5e5] dark:border-[#333] text-gray-800 dark:text-gray-200">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" />
            <span>LOCAL HISTORY</span>
          </div>
          <button
            onClick={() => clearHistory(activeFile.id)}
            className="p-1 rounded text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-[#3f2121] cursor-pointer"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#e5e5e5] dark:border-[#333] flex items-center justify-between bg-gray-50 dark:bg-[#252526]">
          <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
            Pause History Recording
          </span>
          <button
            onClick={() =>
              updateSettings({ pauseHistory: !settings.pauseHistory })
            }
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${settings.pauseHistory ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"}`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${settings.pauseHistory ? "translate-x-4" : "translate-x-0"}`}
            />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {settings.pauseHistory && (
            <div className="mx-4 mt-4 p-3 rounded bg-blue-50 dark:bg-blue-900/20 text-xs text-blue-800 dark:text-blue-300">
              History recording is paused. New saves will not generate
              revisions.
            </div>
          )}

          {sortedRevisions.length === 0 ? (
            <div className="p-6 flex flex-col items-center text-center text-gray-400 dark:text-gray-500">
              <Clock className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm">No revisions found.</p>
              <p className="text-xs mt-1">Changes are captured on save.</p>
            </div>
          ) : (
            <div className="p-3">
              <div className="relative border-l-2 border-gray-200 dark:border-gray-700 ml-3 pb-4">
                {sortedRevisions.map((revision, index) => (
                  <div key={revision.id} className="mb-4 ml-4 group">
                    <div className="absolute w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full mt-1.5 -left-[7px] border-2 border-white dark:border-[#1e1e1e]" />
                    <div className="bg-white dark:bg-[#2d2d30] border border-gray-200 dark:border-[#444] rounded p-2 text-xs shadow-sm group-hover:border-blue-300 dark:group-hover:border-blue-600">
                      <div className="text-gray-500 dark:text-gray-400 mb-2">
                        {formatDistanceToNow(revision.timestamp, {
                          addSuffix: true,
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            restoreRevision(activeFile.id, revision.id)
                          }
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 dark:bg-[#3e3e42] dark:text-gray-300 dark:hover:bg-blue-900 dark:hover:text-blue-300 transition-colors cursor-pointer"
                        >
                          <RefreshCcw className="w-3 h-3" />
                          Restore
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
