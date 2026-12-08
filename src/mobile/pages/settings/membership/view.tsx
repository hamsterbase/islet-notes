import { useService } from '@/hooks/use-service';
import { CellListGroup } from '@/mobile/components/CellList';
import { HeaderLayoutPage } from '@/mobile/components/layout/HeaderLayoutPage';
import { cx, styles } from '@/mobile/styles/ui';
import { MembershipSettings } from '@/mobile/test.id';
import { localize } from '@/nls';
import type { MembershipStatus } from '@/services/membership/common/membershipService';
import { parseMembershipSource } from '@/services/membership/common/membershipSource';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { ITrackService } from '@/services/track/common/trackService';
import {
  BadgeCheck,
  Crown,
  Hourglass,
  Image,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import React, { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { MembershipFeature } from './feature';

interface MembershipPageViewProps {
  account?: ReactNode;
  purchaseActions?: ReactNode;
  status: MembershipStatus;
}

interface MembershipPresentation {
  description: string;
  featureTitle: string;
  icon: LucideIcon;
  iconClassName: string;
  pageTitle: string;
  statusTitle: string;
}

export function MembershipPageView({ account, purchaseActions, status }: MembershipPageViewProps) {
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const location = useLocation();
  const source = parseMembershipSource(location.search);
  const trackedSourceRef = useRef<string>();

  useEffect(() => {
    if (trackedSourceRef.current === source) return;
    trackedSourceRef.current = source;
    trackService.trackEvent('membership_page_view', { source });
  }, [source, trackService]);

  const presentation = membershipPresentation(status.active);
  const HeroIcon = presentation.icon;
  const features = [
    {
      description: localize(
        'settings.membership.feature.chatBackgroundDesc',
        'Set a custom chat background for each notebook.',
      ),
      icon: Image,
      testId: MembershipSettings.featureChatBackground,
      title: localize('settings.membership.feature.chatBackground', 'Chat background'),
    },
    {
      description: localize(
        'settings.membership.feature.messageColorDesc',
        'Customize bubble colors and gradients for yourself and identities.',
      ),
      icon: Palette,
      testId: MembershipSettings.featureMessageColor,
      title: localize('settings.membership.feature.messageColor', 'Message color'),
    },
    {
      description: localize(
        'settings.membership.feature.timeMachineDesc',
        'Send entries to the past or future.',
      ),
      icon: Hourglass,
      testId: MembershipSettings.featureTimeMachine,
      title: localize('settings.membership.feature.timeMachine', 'Time machine'),
    },
    {
      description: localize(
        'settings.membership.feature.authenticationDesc',
        'Lock the app with biometrics or device passcode.',
      ),
      icon: ShieldCheck,
      testId: MembershipSettings.featureAuthentication,
      title: localize('settings.membership.feature.authentication', 'Authentication'),
    },
  ];

  return (
    <HeaderLayoutPage
      rootClassName={styles.Page.GroupedRoot}
      contentClassName={styles.Membership.PageContent}
      pageTestId={MembershipSettings.page}
      contentTestId={MembershipSettings.content}
      header={{ title: presentation.pageTitle, showBack: true }}
    >
      <section className={styles.Membership.HeroCard}>
        <div className={cx(styles.Membership.HeroIcon, presentation.iconClassName)}>
          <HeroIcon aria-hidden='true' />
        </div>
        <p className={styles.Membership.HeroTitle} data-test-id={MembershipSettings.status}>
          {presentation.statusTitle}
        </p>
        <p className={styles.Membership.HeroDesc}>{presentation.description}</p>
      </section>

      {account}

      <div className={styles.Membership.FeatureSectionTitle}>{presentation.featureTitle}</div>
      <section className={styles.Membership.FeatureSection}>
        {features.map((feature) => (
          <MembershipFeature key={feature.testId} active={status.active} {...feature} />
        ))}
      </section>

      {/* 未来消息入口不区分会员：非会员也可能有历史未来消息，需要能查看和删除。 */}
      <CellListGroup
        className={styles.Membership.FutureMessagesGroup}
        items={[
          {
            label: localize('settings.membership.futureMessages', 'Future messages'),
            testId: MembershipSettings.futureMessagesEntry,
            onClick: () =>
              navigationService.navigate({ path: '/settings/membership/future-messages' }),
          },
        ]}
      />

      {status.active ? null : (
        <div className={styles.Membership.PurchaseActions}>{purchaseActions}</div>
      )}
    </HeaderLayoutPage>
  );
}

function membershipPresentation(active: boolean): MembershipPresentation {
  if (active) {
    return {
      description: localize('settings.membership.activatedDesc', 'Benefits are active.'),
      featureTitle: localize('settings.membership.unlockedFeatures', 'Unlocked'),
      icon: BadgeCheck,
      iconClassName: styles.Membership.HeroIconActive,
      pageTitle: localize('settings.membership.center', 'Membership'),
      statusTitle: localize('settings.membership.activated', 'Membership activated'),
    };
  }
  return {
    description: localize(
      'settings.membership.purchaseDesc',
      'One-time purchase, lifetime access. Includes future appearance and local features.',
    ),
    featureTitle: localize('settings.membership.features', 'Benefits'),
    icon: Crown,
    iconClassName: styles.Membership.HeroIconPurchase,
    pageTitle: localize('settings.membership.open', 'Get membership'),
    statusTitle: localize('settings.membership.open', 'Get membership'),
  };
}
