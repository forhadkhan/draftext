import React from "react";
import { Keyboard, X } from "lucide-react";

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#252526] border border-gray-200 dark:border-[#333] rounded-lg shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-[#333]">
          <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
            <Keyboard className="w-4 h-4" />
            Keyboard Shortcuts
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-[#333] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 gap-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Save</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + S
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Download As...</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + Shift + S
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Upload File</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + O
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>New File</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Alt/⌥ + N
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Toggle Sidebar</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + B
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Find & Replace</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + F
              </kbd>
            </div>
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-[#333] pb-2">
              <span>Revision History</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                Ctrl/⌘ + Shift + H
              </kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Command Palette</span>
              <kbd className="font-mono bg-gray-100 dark:bg-[#333] px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-[#444]">
                F1
              </kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
