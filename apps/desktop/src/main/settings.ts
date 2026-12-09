import type { ClipboardMode, DockEdge, Settings } from '../shared/contract.ts';
import { DEFAULT_SHORTCUT, isShortcut } from '../shared/shortcut.ts';
import { resolve } from 'node:path';
import type { PrivateFile } from './private-file.ts';

const edges: readonly DockEdge[] = ['bottom', 'top', 'left', 'right'];
const clipboardModes: readonly ClipboardMode[] = ['always', 'if-paste-fails', 'never'];
export const defaultSettings: Settings = { provider: 'api-key', codexLoginAcknowledged: false, edge: 'bottom', clipboard: 'if-paste-fails', keepHistory: true, showPill: true, shortcut: DEFAULT_SHORTCUT, microphone: '' };

/** Startup follows CODEX_HOME; Reset explicitly selects the OS user's normal Codex folder. */
export function codexLoginFolders(settings: Settings, inheritedHome: string | undefined, userHome: string) {
  const defaultFolder = resolve(userHome, '.codex');
  const folder = resolve(settings.codexHome || inheritedHome || defaultFolder);
  return { folder, defaultFolder };
}

const isEdge = (value: unknown): value is DockEdge => edges.some(edge => edge === value);
const isClipboardMode = (value: unknown): value is ClipboardMode => clipboardModes.some(mode => mode === value);

/** Applies the panel's editable fields one by one; invalid values keep the current value. */
export function mergeSettings(current: Settings, value: unknown): Settings {
  if (typeof value !== 'object' || value === null) return current;
  const next = { ...current };
  if ('edge' in value && isEdge(value.edge)) next.edge = value.edge;
  if ('clipboard' in value && isClipboardMode(value.clipboard)) next.clipboard = value.clipboard;
  if ('keepHistory' in value && typeof value.keepHistory === 'boolean') next.keepHistory = value.keepHistory;
  if ('showPill' in value && typeof value.showPill === 'boolean') next.showPill = value.showPill;
  if ('shortcut' in value && isShortcut(value.shortcut)) next.shortcut = value.shortcut;
  if ('microphone' in value && typeof value.microphone === 'string') next.microphone = value.microphone;
  return next;
}

/** Reads settings.json, which also holds the Codex folder chosen in the folder dialog. */
export function parseStoredSettings(value: unknown): Settings {
  const settings: Settings = { ...mergeSettings(defaultSettings, value), provider: 'codex-login', codexLoginAcknowledged: false };
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    settings.provider = 'provider' in value && value.provider === 'api-key' ? 'api-key' : 'codex-login';
    settings.codexLoginAcknowledged = 'provider' in value && value.provider === 'codex-login'
      && 'codexLoginAcknowledged' in value && value.codexLoginAcknowledged === true;
  }
  if (typeof value === 'object' && value !== null && 'codexHome' in value && typeof value.codexHome === 'string') {
    settings.codexHome = value.codexHome;
  }
  return settings;
}

const unreadableProfileSettings = parseStoredSettings(null);

export async function loadStoredSettings(file: PrivateFile): Promise<{ stored?: object; settings: Settings }> {
  const result = await file.readJSONOrSetAside(value => typeof value === 'object' && value !== null && !Array.isArray(value) ? value : undefined);
  if (result === 'missing') return { settings: defaultSettings };
  if (result === 'unreadable') return { settings: unreadableProfileSettings };
  return { stored: result.value, settings: parseStoredSettings(result.value) };
}

/** Keep host-specific stored fields out of the panel contract while preserving them on a save. */
export function serializeStoredSettings(original: unknown, settings: Settings) {
  const stored = typeof original === 'object' && original !== null && !Array.isArray(original) ? original : {};
  return JSON.stringify({ ...stored, ...settings, codexHome: settings.codexHome });
}
