import { base64ToBytes } from '@/base/just-vibes/binary-codec';
import { localize } from '@/nls';
import { IHostService } from '@/services/native/common/hostService';
import {
  AutomaticUpdateChecksPreference,
  IgnoredUpdateVersionPreference,
} from '@/services/preferences/common/appPreferences';
import { Emitter, Event } from 'vscf/base/common/event';
import { createDecorator } from 'vscf/platform/instantiation/common';
import { z } from 'zod';

export const ANDROID_UPDATE_MANIFEST_URL =
  'https://downloads.hamsterbase.com/islet-release/updates/android/latest.json';

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_MANIFEST_BYTES = 64 * 1024;

const manifestSchema = z.object({
  version: z.string().regex(/^\d{4}\.\d{2}\.\d{4}$/),
  url: z.string(),
});

export type AppUpdateTriggerSource = 'auto' | 'manual';

export interface AppUpdateManifest {
  readonly version: string;
  readonly url: string;
}

export interface AppUpdatePrompt extends AppUpdateManifest {
  readonly source: AppUpdateTriggerSource;
}

export type AppUpdateCheckResult =
  | { readonly status: 'disabled' }
  | { readonly status: 'not-available' }
  | { readonly status: 'available'; readonly version: string }
  | { readonly status: 'error'; readonly message: string };

export interface IAppUpdateService {
  readonly _serviceBrand: undefined;
  readonly supported: boolean;
  readonly canCheckUpdates: boolean;
  readonly currentVersion?: string;
  readonly automatic: boolean;
  readonly checking: boolean;
  readonly prompt?: AppUpdatePrompt;
  readonly onDidChange: Event<void>;
  start(): Promise<void>;
  setAutomatic(enabled: boolean): Promise<void>;
  check(manual?: boolean): Promise<AppUpdateCheckResult | undefined>;
  acceptPrompt(): Promise<void>;
  ignorePrompt(): Promise<void>;
  dismissPrompt(): void;
}

export const IAppUpdateService = createDecorator<IAppUpdateService>('IAppUpdateService');

export function isNewerAppVersion(candidate: string, current: string): boolean {
  const left = parseVersionParts(candidate);
  const right = parseVersionParts(current);
  if (!left || !right) return false;
  for (let index = 0; index < 3; index += 1) {
    const diff = left[index] - right[index];
    if (diff !== 0) return diff > 0;
  }
  return false;
}

function parseVersionParts(version: string): readonly number[] | undefined {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return undefined;
  return version.split('.').map(Number);
}

function parseUpdateManifest(raw: unknown, feedUrl: URL): AppUpdateManifest {
  const parsed = manifestSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(localize('updates.invalidManifest', 'Invalid update manifest.'));
  }
  let url: URL;
  try {
    url = new URL(parsed.data.url);
  } catch {
    throw new Error(localize('updates.invalidManifest', 'Invalid update manifest.'));
  }
  if (
    url.protocol !== 'https:' ||
    url.host !== feedUrl.host ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !url.pathname.endsWith('.apk')
  ) {
    throw new Error(localize('updates.invalidManifest', 'Invalid update manifest.'));
  }
  return { version: parsed.data.version, url: url.href };
}

function extractErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  return (raw.split('\n')[0] ?? '').trim().slice(0, 300);
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Request timed out'));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Android 软件更新检测：前端拉取并校验更新清单，支持忽略单版本与跳转系统浏览器下载。 */
export class AppUpdateService implements IAppUpdateService {
  readonly _serviceBrand: undefined;
  private readonly _onDidChange = new Emitter<void>();
  readonly onDidChange = this._onDidChange.event;

  private started = false;
  private _currentVersion?: string;
  private _canCheckUpdates = false;
  private _prompt?: AppUpdatePrompt;
  private _manualChecking = false;
  private inFlightManifest?: Promise<AppUpdateManifest>;
  private lastCheckedAt = 0;

  constructor(@IHostService private readonly hostService: IHostService) {}

  get supported(): boolean {
    return this.hostService.caniuse('appUpdate');
  }

  get canCheckUpdates(): boolean {
    return this._canCheckUpdates && Boolean(this._currentVersion);
  }

  get currentVersion(): string | undefined {
    return this._currentVersion;
  }

  get checking(): boolean {
    return this._manualChecking;
  }

  get prompt(): AppUpdatePrompt | undefined {
    return this._prompt;
  }

  get automatic(): boolean {
    if (!this.canCheckUpdates) return false;
    return this.hostService.getPreference(AutomaticUpdateChecksPreference);
  }

  async start(): Promise<void> {
    if (this.started || !this.supported) return;
    this.started = true;
    try {
      const info = await this.hostService.getAppUpdateInfo();
      this._currentVersion = info.version.trim() || undefined;
      this._canCheckUpdates = !info.debug && Boolean(this._currentVersion) && info.canCheckUpdates;
    } catch {
      this._currentVersion = undefined;
      this._canCheckUpdates = false;
    }
    this._onDidChange.fire();
    if (!this.canCheckUpdates) return;
    if (this.automatic) {
      void this.check(false);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  async setAutomatic(enabled: boolean): Promise<void> {
    if (!this.canCheckUpdates || enabled === this.automatic) return;
    await this.hostService.savePreference(AutomaticUpdateChecksPreference, enabled);
    this._onDidChange.fire();
    if (enabled) {
      void this.check(false);
    }
  }

  async check(manual = true): Promise<AppUpdateCheckResult | undefined> {
    if (!this.supported) return undefined;
    if (!this.canCheckUpdates || !this._currentVersion) {
      return manual ? { status: 'disabled' } : undefined;
    }
    if (!manual && (!this.automatic || this.inFlightManifest)) return undefined;
    if (manual && this._manualChecking) return undefined;

    const currentVersion = this._currentVersion;
    if (manual) {
      this._manualChecking = true;
      this._onDidChange.fire();
    }

    try {
      const manifest = await this.fetchManifestOnce();
      this.lastCheckedAt = Date.now();
      if (!manual && !this.automatic) return undefined;

      if (isNewerAppVersion(manifest.version, currentVersion)) {
        if (!manual && manifest.version === this.readIgnoredVersion()) {
          return { status: 'not-available' };
        }
        this._prompt = { ...manifest, source: manual ? 'manual' : 'auto' };
        return { status: 'available', version: manifest.version };
      }
      if (this._prompt && !isNewerAppVersion(this._prompt.version, currentVersion)) {
        this._prompt = undefined;
      }
      return { status: 'not-available' };
    } catch (error) {
      if (!manual) {
        console.warn('自动检查更新失败', error);
        return undefined;
      }
      return { status: 'error', message: extractErrorMessage(error) };
    } finally {
      if (manual) {
        this._manualChecking = false;
      }
      this._onDidChange.fire();
    }
  }

  async acceptPrompt(): Promise<void> {
    const target = this._prompt;
    if (!target) return;
    await this.hostService.openExternalUrl(target.url);
    if (this._prompt === target) {
      this._prompt = undefined;
      this._onDidChange.fire();
    }
  }

  async ignorePrompt(): Promise<void> {
    const target = this._prompt;
    if (!target) return;
    this._prompt = undefined;
    this._onDidChange.fire();
    await this.hostService.savePreference(IgnoredUpdateVersionPreference, target.version);
  }

  dismissPrompt(): void {
    if (!this._prompt) return;
    this._prompt = undefined;
    this._onDidChange.fire();
  }

  private fetchManifestOnce(): Promise<AppUpdateManifest> {
    this.inFlightManifest ??= this.fetchManifest().finally(() => {
      this.inFlightManifest = undefined;
    });
    return this.inFlightManifest;
  }

  private async fetchManifest(): Promise<AppUpdateManifest> {
    const feedUrl = new URL(ANDROID_UPDATE_MANIFEST_URL);
    // R2 下载域名未开启 WebView 跨域头，原生端复用既有 OkHttp 桥接请求，不携带 Cookie。
    const response = await withTimeout(
      this.hostService.request({
        url: feedUrl.href,
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      }),
      REQUEST_TIMEOUT_MS,
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`HTTP ${response.status}`);
    }
    const bytes = base64ToBytes(response.body);
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_MANIFEST_BYTES) {
      throw new Error(localize('updates.invalidManifest', 'Invalid update manifest.'));
    }

    let json: unknown;
    try {
      json = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw new Error(localize('updates.invalidManifest', 'Invalid update manifest.'));
    }
    return parseUpdateManifest(json, feedUrl);
  }

  private readIgnoredVersion(): string | undefined {
    return this.hostService.getPreference(IgnoredUpdateVersionPreference);
  }

  private readonly handleVisibilityChange = () => {
    if (
      !document.hidden &&
      this.automatic &&
      Date.now() - this.lastCheckedAt >= CHECK_INTERVAL_MS
    ) {
      void this.check(false);
    }
  };
}
