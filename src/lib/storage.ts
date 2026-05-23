import { get, set, del } from "idb-keyval";
import { EditorFile, EditorSettings } from "../types";

const STORE_FILES_KEY = "browser-editor-files";
const STORE_SETTINGS_KEY = "browser-editor-settings";
const STORE_ACTIVE_KEY = "browser-editor-active";

export async function saveFilesToDb(files: EditorFile[]): Promise<void> {
  await set(STORE_FILES_KEY, files);
}

export async function loadFilesFromDb(): Promise<EditorFile[]> {
  const files = await get<EditorFile[]>(STORE_FILES_KEY);
  return files || [];
}

export async function saveSettingsToDb(
  settings: EditorSettings,
): Promise<void> {
  await set(STORE_SETTINGS_KEY, settings);
}

export async function loadSettingsFromDb(): Promise<
  EditorSettings | undefined
> {
  return await get<EditorSettings>(STORE_SETTINGS_KEY);
}

export async function saveActiveFileId(id: string | null): Promise<void> {
  await set(STORE_ACTIVE_KEY, id);
}

export async function loadActiveFileId(): Promise<string | null> {
  const id = await get<string>(STORE_ACTIVE_KEY);
  return id || null;
}
