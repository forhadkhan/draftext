export interface Revision {
  id: string;
  timestamp: number;
  content: string;
}

export interface EditorFile {
  id: string;
  name: string;
  content: string;
  lastModified: number;
  revisions: Revision[];
}

export interface EditorSettings {
  theme: "light" | "dark" | "system";
  fontSize: number;
  fontFamily: string;
  lineNumbers: "on" | "off";
  wordWrap: "on" | "off";
  pauseHistory: boolean;
}

export const DEFAULT_SETTINGS: EditorSettings = {
  theme: "system",
  fontSize: 14,
  fontFamily: "Inter, system-ui, sans-serif",
  lineNumbers: "on",
  wordWrap: "on",
  pauseHistory: false,
};
