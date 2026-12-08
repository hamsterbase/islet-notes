import { useService } from '@/hooks/use-service';
import { CellListGroup } from '@/mobile/components/CellList';
import { HeaderPage } from '@/mobile/components/layout/HeaderPage';
import { styles } from '@/mobile/styles/ui';
import { MembershipSettings } from '@/mobile/test.id';
import { localize } from '@/nls';
import {
  appendMembershipSource,
  parseMembershipSource,
} from '@/services/membership/common/membershipSource';
import { IHostService } from '@/services/native/common/hostService';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { ITrackService } from '@/services/track/common/trackService';
import React from 'react';
import { Navigate, useLocation } from 'react-router';

const MBD_MEMBERSHIP_URL = 'https://mbd.pub/o/bread/YZaTm5lqZg==';
const MBD_LIFETIME_PRICE = '¥30';

export function SettingsMembershipPurchasePage() {
  const hostService = useService(IHostService);
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const location = useLocation();
  const source = parseMembershipSource(location.search);

  // iOS 必须统一走 App Store 内购，禁止进入面包多等外部支付页。
  if (hostService.platform === 'ios') {
    return <Navigate to='/settings/membership' replace />;
  }

  const steps = [
    localize(
      'settings.membership.purchaseGuideStep1',
      'Tap below to complete your one-time payment on MBD.',
    ),
    localize(
      'settings.membership.purchaseGuideStep2',
      'Copy the order ID from the MBD payment confirmation page.',
    ),
    localize(
      'settings.membership.purchaseGuideStep3',
      'Return here, open Redeem MBD, and paste the order ID to activate.',
    ),
  ];

  return (
    <HeaderPage
      pageTestId={MembershipSettings.purchasePage}
      contentTestId={MembershipSettings.purchaseContent}
      header={{
        title: localize('settings.membership.purchase', 'Purchase'),
        showBack: true,
      }}
    >
      <div className={styles.Cell.GroupStack}>
        <section className={styles.Membership.PriceCard}>
          <div className={styles.Membership.PriceRow}>
            <span className={styles.Membership.PriceAmount}>{MBD_LIFETIME_PRICE}</span>
            <span className={styles.Membership.PriceCycle}>
              {localize('settings.membership.purchasePriceCycle', 'One-time, lifetime')}
            </span>
          </div>
          <p className={styles.Membership.PriceDesc}>
            {localize(
              'settings.membership.purchasePriceDesc',
              'Includes all current and future appearance and local features.',
            )}
          </p>
        </section>

        <section className={styles.Membership.GuideCard}>
          <p className={styles.Membership.GuideTitle}>
            {localize('settings.membership.purchaseGuideTitle', 'How to activate')}
          </p>
          <ol className={styles.Membership.GuideSteps}>
            {steps.map((text, index) => (
              <li key={index} className={styles.Membership.GuideStep}>
                <span className={styles.Membership.GuideIndex}>{index + 1}</span>
                <p className={styles.Membership.GuideText}>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <CellListGroup
          items={[
            {
              label: localize('settings.membership.purchaseMbd', 'Purchase on MBD'),
              testId: MembershipSettings.mbdPurchaseLink,
              onClick: () => {
                trackService.trackEvent('purchase_start', { channel: 'mbd', source });
                window.open(MBD_MEMBERSHIP_URL, '_blank', 'noopener,noreferrer');
              },
            },
            {
              label: localize('settings.membership.redeemMbdChannel', 'Redeem MBD'),
              testId: MembershipSettings.mbdChannel,
              onClick: () =>
                navigationService.navigate({
                  path: appendMembershipSource('/settings/membership/purchase/mianbaoduo', source),
                }),
            },
          ]}
        />
      </div>
    </HeaderPage>
  );
}
