import { APP_VERSION } from '@/base/common/version';
import { getAnalyticsRoutePath } from '@/mobile/route';
import { isExperienceMode } from '@/mobile/utils/experienceMode';
import { MembershipPurchasedCachePreference } from '@/services/membership/common/membershipService';
import { IHostService } from '@/services/native/common/hostService';
import { AnalyticsEnabledPreference } from '@/services/preferences/common/appPreferences';
import { createDecorator } from 'vscf/platform/instantiation/common';

export const ANALYTICS_ENDPOINT = 'https://u.hamsterbase.com/api/send';
export const ANALYTICS_WEBSITE_ID = 'd9bfc9e1-1e97-4b80-9cc9-482da58e162e';
// 固定虚拟主机名，避免上报扩展 ID、localhost 或局域网地址。
export const ANALYTICS_HOSTNAME = 'islet.hamsterbase.com';

const ANALYTICS_APP_VERSION_KEY = 'app_version';
const ANALYTICS_PLATFORM_KEY = 'platform';
const ANALYTICS_MODE_KEY = 'mode';
const ANALYTICS_IS_MEMBER_KEY = 'is_member';
const RESERVED_EVENT_DATA_KEYS = new Set([
  ANALYTICS_APP_VERSION_KEY,
  ANALYTICS_PLATFORM_KEY,
  ANALYTICS_MODE_KEY,
  ANALYTICS_IS_MEMBER_KEY,
]);
const MAX_STRING_VALUE_LENGTH = 64;

export type AnalyticsPlatform = 'ios' | 'android' | 'extension';
export type AnalyticsMode = 'experience' | 'formal';

export type AnalyticsPrimitive = string | number | boolean;
export type AnalyticsEventData = Record<string, AnalyticsPrimitive | undefined>;

export interface ITrackService {
  readonly _serviceBrand: undefined;
  start(): void;
  trackPageView(pathname?: string): void;
  trackEvent(eventName: string, eventData?: Record<string, unknown>): void;
}

export class TrackService implements ITrackService {
  public readonly _serviceBrand: undefined;
  private cacheToken: string | undefined;
  private lastPageViewPath: string | undefined;

  constructor(@IHostService private readonly hostService: IHostService) {}

  start(): void {
    // 直接调用 Umami /api/send，无需注入外部脚本；页面浏览由路由层统一上报。
    if (!this.canTrack()) {
      this.resetSessionState();
    }
  }

  trackPageView(pathname?: string): void {
    if (!this.canTrack()) {
      this.resetSessionState();
      return;
    }
    const analyticsPath = this.resolveAnalyticsPath(pathname);
    if (this.lastPageViewPath === analyticsPath) return;
    this.lastPageViewPath = analyticsPath;
    this.send({ url: analyticsPath });
  }

  trackEvent(eventName: string, eventData?: Record<string, unknown>): void {
    if (!this.canTrack()) {
      this.resetSessionState();
      return;
    }
    const trimmedName = eventName.trim();
    if (!trimmedName) return;
    this.send({
      url: this.resolveAnalyticsPath(),
      name: trimmedName,
      data: eventData,
    });
  }

  private canTrack(): boolean {
    if (!this.hostService.isNative && !this.hostService.isExtension) return false;
    return this.isAnalyticsPreferenceEnabled();
  }

  private isAnalyticsPreferenceEnabled(): boolean {
    if (typeof this.hostService.getPreference !== 'function') return true;
    try {
      return this.hostService.getPreference(AnalyticsEnabledPreference);
    } catch {
      return true;
    }
  }

  private getAnalyticsPlatform(): AnalyticsPlatform {
    if (this.hostService.isExtension) return 'extension';
    return this.hostService.platform === 'ios' ? 'ios' : 'android';
  }

  private getAnalyticsMode(): AnalyticsMode {
    return isExperienceMode() ? 'experience' : 'formal';
  }

  private getIsMember(mode: AnalyticsMode): boolean {
    // 体验模式默认开启全部会员权益；正式模式读取本地同步缓存的激活状态。
    if (mode === 'experience') return true;
    if (typeof this.hostService.getPreference !== 'function') return false;
    try {
      return this.hostService.getPreference(MembershipPurchasedCachePreference)?.active === true;
    } catch {
      return false;
    }
  }

  private resolveAnalyticsPath(pathname?: string): string {
    const rawPath = pathname ?? this.readCurrentPathname();
    return getAnalyticsRoutePath(stripQueryAndHash(rawPath));
  }

  private readCurrentPathname(): string {
    if (this.hostService.routerType === 'hash') {
      const hashPath = window.location.hash.replace(/^#/, '');
      return hashPath.startsWith('/') ? hashPath : `/${hashPath}`;
    }
    return window.location.pathname || '/';
  }

  private resetSessionState(): void {
    this.cacheToken = undefined;
    this.lastPageViewPath = undefined;
  }

  private send(options: { url: string; name?: string; data?: Record<string, unknown> }): void {
    if (typeof fetch !== 'function') return;

    const mode = this.getAnalyticsMode();
    const payload: Record<string, unknown> = {
      website: ANALYTICS_WEBSITE_ID,
      hostname: ANALYTICS_HOSTNAME,
      language: getNavigatorLanguage(),
      referrer: '',
      screen: getScreenResolution(),
      url: options.url,
      data: sanitizeEventData(
        {
          platform: this.getAnalyticsPlatform(),
          mode,
          isMember: this.getIsMember(mode),
        },
        options.data,
      ),
    };
    if (options.name) {
      payload.name = options.name;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.cacheToken) {
      headers['x-umami-cache'] = this.cacheToken;
    }

    void fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: 'event', payload }),
      keepalive: true,
    })
      .then(async (response) => {
        if (!response.ok) return;
        const nextCache = extractUmamiCacheToken(await response.text());
        if (nextCache && this.canTrack()) {
          this.cacheToken = nextCache;
        }
      })
      .catch(() => undefined);
  }
}

export const ITrackService = createDecorator<ITrackService>('ITrackService');

/** 将数量分桶，避免上报可关联个人的精确条数。 */
export function bucketAnalyticsCount(count: number): string {
  if (count <= 0) return '0';
  if (count <= 10) return '1-10';
  if (count <= 100) return '11-100';
  if (count <= 1000) return '101-1000';
  return '1000+';
}

function sanitizeEventData(
  context: {
    platform: AnalyticsPlatform;
    mode: AnalyticsMode;
    isMember: boolean;
  },
  rawData?: Record<string, unknown>,
): Record<string, AnalyticsPrimitive> {
  const sanitized: Record<string, AnalyticsPrimitive> = {};
  if (rawData) {
    for (const [key, value] of Object.entries(rawData)) {
      if (RESERVED_EVENT_DATA_KEYS.has(key)) continue;
      if (typeof value === 'boolean') {
        sanitized[key] = value;
      } else if (typeof value === 'number' && Number.isFinite(value)) {
        sanitized[key] = value;
      } else if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed) sanitized[key] = trimmed.slice(0, MAX_STRING_VALUE_LENGTH);
      }
    }
  }
  sanitized[ANALYTICS_APP_VERSION_KEY] = APP_VERSION;
  sanitized[ANALYTICS_PLATFORM_KEY] = context.platform;
  sanitized[ANALYTICS_MODE_KEY] = context.mode;
  sanitized[ANALYTICS_IS_MEMBER_KEY] = context.isMember;
  return sanitized;
}

function stripQueryAndHash(rawPath: string): string {
  try {
    return new URL(rawPath, 'https://islet.local').pathname;
  } catch {
    const withoutHash = rawPath.split('#')[0] ?? '/';
    const withoutQuery = withoutHash.split('?')[0] ?? '/';
    return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  }
}

function getNavigatorLanguage(): string {
  return typeof navigator !== 'undefined' && navigator.language ? navigator.language : '';
}

function getScreenResolution(): string {
  if (typeof window === 'undefined' || !window.screen) return '';
  return `${window.screen.width}x${window.screen.height}`;
}

function extractUmamiCacheToken(rawText: string): string | undefined {
  const trimmed = rawText.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = JSON.parse(trimmed) as { cache?: unknown };
    if (typeof parsed?.cache === 'string' && parsed.cache.trim()) {
      return parsed.cache.trim();
    }
    return undefined;
  } catch {
    return trimmed.length <= 2048 ? trimmed : undefined;
  }
}
