import { getIdentityById } from '@/core/diary/selectors';
import { useService } from '@/hooks/use-service';
import { MessageColorPicker } from '@/mobile/components/MessageColorPicker';
import { HeaderPage } from '@/mobile/components/layout/HeaderPage';
import { useDiaryModel } from '@/mobile/hooks/useDiaryModel';
import { useMembershipStatus } from '@/mobile/hooks/useMembershipStatus';
import { MessageColorUI } from '@/mobile/test.id';
import { localize } from '@/nls';
import { IDiaryService } from '@/services/diary/common/diaryService';
import { buildMembershipPath } from '@/services/membership/common/membershipSource';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { ITrackService } from '@/services/track/common/trackService';
import React from 'react';
import { Navigate, useParams } from 'react-router';

export function IdentityMessageColorPage() {
  const { identityId } = useParams();
  const model = useDiaryModel();
  const diaryService = useService(IDiaryService);
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const { status: membershipStatus, isLoading: membershipLoading } = useMembershipStatus();
  const identity = identityId ? getIdentityById(model, identityId) : undefined;

  if (!identity || !identityId) {
    return <Navigate to='/identities' replace />;
  }

  return (
    <HeaderPage
      pageTestId={MessageColorUI.identityPage}
      contentTestId={MessageColorUI.content}
      header={{ title: localize('messageColor.title', 'Message color'), showBack: true }}
    >
      <MessageColorPicker
        value={identity.messageColor}
        vipEnabled={membershipStatus.active}
        vipLoading={membershipLoading}
        onVipRequired={() => {
          trackService.trackEvent('paywall_trigger', { source: 'message_color' });
          navigationService.navigate({ path: buildMembershipPath('message_color') });
        }}
        onChange={(style) => {
          trackService.trackEvent('message_color_update', {
            target: 'identity',
            action: style ? 'set' : 'clear',
          });
          diaryService.updateIdentityMessageColor(identityId, style);
        }}
      />
    </HeaderPage>
  );
}
