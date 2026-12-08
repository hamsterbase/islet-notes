import { useService } from '@/hooks/use-service';
import { useMembershipStatus } from '@/mobile/hooks/useMembershipStatus';
import { MembershipSettings } from '@/mobile/test.id';
import { styles } from '@/mobile/styles/ui';
import { localize } from '@/nls';
import {
  appendMembershipSource,
  parseMembershipSource,
} from '@/services/membership/common/membershipSource';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import React from 'react';
import { useLocation } from 'react-router';
import { MembershipAccount } from './account';
import { MembershipPageView } from './view';

export function SettingsMembershipPage() {
  const navigationService = useService(INavigationService);
  const location = useLocation();
  const source = parseMembershipSource(location.search);
  const { status, isLoading } = useMembershipStatus();

  return (
    <MembershipPageView
      status={status}
      account={<MembershipAccount memberId={status.memberId} />}
      purchaseActions={
        <button
          className={styles.Membership.PurchaseButton}
          type='button'
          data-test-id={MembershipSettings.purchaseEntry}
          disabled={isLoading || !status.configured}
          onClick={() =>
            navigationService.navigate({
              path: appendMembershipSource('/settings/membership/purchase', source),
            })
          }
        >
          {localize('settings.membership.goPurchase', 'Purchase')}
        </button>
      }
    />
  );
}
