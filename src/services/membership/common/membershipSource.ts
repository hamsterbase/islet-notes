export type MembershipSource =
  | 'time_machine'
  | 'chat_background'
  | 'message_color'
  | 'app_lock'
  | 'settings'
  | 'direct';

const KNOWN_MEMBERSHIP_SOURCES = new Set<MembershipSource>([
  'time_machine',
  'chat_background',
  'message_color',
  'app_lock',
  'settings',
  'direct',
]);

/** 统一生成会员中心路径并附带来源参数，供各平台路由分流与漏斗归因使用。 */
export function buildMembershipPath(source: MembershipSource): string {
  return `/settings/membership?source=${encodeURIComponent(source)}`;
}

/** 透传来源参数到子页面路径（非 iOS 购买页、面包多兑换页）。 */
export function appendMembershipSource(path: string, source: MembershipSource): string {
  if (source === 'direct') return path;
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}source=${encodeURIComponent(source)}`;
}

/** 从 URL query 解析白名单来源参数，未知或缺失统一回退为 direct。 */
export function parseMembershipSource(search: string): MembershipSource {
  const raw = new URLSearchParams(search).get('source')?.trim();
  if (raw && KNOWN_MEMBERSHIP_SOURCES.has(raw as MembershipSource)) {
    return raw as MembershipSource;
  }
  return 'direct';
}
