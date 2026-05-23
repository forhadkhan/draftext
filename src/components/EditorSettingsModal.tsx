import React, { useState } from "react";
import { useStore } from "../store/useStore";
import { Settings as SettingsIcon, X, Keyboard } from "lucide-react";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";

export function EditorSettingsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { settings, updateSettings } = useStore();
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#252526] border border-gray-200 dark:border-[#333] rounded-lg shadow-xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-[#333]">
          <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
            <SettingsIcon className="w-4 h-4" />
            Settings
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-[#333] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Theme
            </label>
            <select
              value={settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value as any })}
              className="w-full rounded border border-gray-300 dark:border-[#444] bg-white dark:bg-[#3c3c3c] text-gray-900 dark:text-gray-100 px-3 py-1.5 text-sm"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Preference</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Font Family
            </label>
            <input
              type="text"
              value={settings.fontFamily}
              onChange={(e) => updateSettings({ fontFamily: e.target.value })}
              className="w-full rounded border border-gray-300 dark:border-[#444] bg-white dark:bg-[#3c3c3c] text-gray-900 dark:text-gray-100 px-3 py-1.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Default Font Size ({settings.fontSize}px)
            </label>
            <input
              type="range"
              min="10"
              max="32"
              step="1"
              value={settings.fontSize}
              onChange={(e) =>
                updateSettings({ fontSize: parseInt(e.target.value, 10) })
              }
              className="w-full"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() =>
                  updateSettings({
                    fontSize: Math.max(10, settings.fontSize - 1),
                  })
                }
                className="px-2 py-1 text-xs border rounded dark:border-[#444] hover:bg-gray-100 dark:hover:bg-[#333] tracking-tighter cursor-pointer"
              >
                A-
              </button>
              <button
                onClick={() => updateSettings({ fontSize: 14 })}
                className="px-2 py-1 text-xs border rounded dark:border-[#444] hover:bg-gray-100 dark:hover:bg-[#333] cursor-pointer"
              >
                Reset
              </button>
              <button
                onClick={() =>
                  updateSettings({
                    fontSize: Math.min(32, settings.fontSize + 1),
                  })
                }
                className="px-2 py-1 text-xs border rounded dark:border-[#444] hover:bg-gray-100 dark:hover:bg-[#333] tracking-wider cursor-pointer"
              >
                A+
              </button>
            </div>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.wordWrap === "on"}
                onChange={(e) =>
                  updateSettings({ wordWrap: e.target.checked ? "on" : "off" })
                }
              />
              Word Wrap
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.lineNumbers === "on"}
                onChange={(e) =>
                  updateSettings({
                    lineNumbers: e.target.checked ? "on" : "off",
                  })
                }
              />
              Line Numbers
            </label>
          </div>

          <div className="pt-2 border-t border-gray-200 dark:border-[#333]">
            <button
              onClick={() => setIsShortcutsOpen(true)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 hover:bg-gray-100 dark:bg-[#333] dark:hover:bg-[#3a3a3a] border border-gray-200 dark:border-[#444] rounded transition-colors"
            >
              <Keyboard className="w-4 h-4" />
              View Keyboard Shortcuts
            </button>
          </div>
        </div>
      </div>

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
}
