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

export function ProfileMessageColorPage() {
  const model = useDiaryModel();
  const diaryService = useService(IDiaryService);
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const { status: membershipStatus, isLoading: membershipLoading } = useMembershipStatus();

  return (
    <HeaderPage
      pageTestId={MessageColorUI.profilePage}
      contentTestId={MessageColorUI.content}
      header={{ title: localize('messageColor.title', 'Message color'), showBack: true }}
    >
      <MessageColorPicker
        value={model.profile.messageColor}
        vipEnabled={membershipStatus.active}
        vipLoading={membershipLoading}
        onVipRequired={() => {
          trackService.trackEvent('paywall_trigger', { source: 'message_color' });
          navigationService.navigate({ path: buildMembershipPath('message_color') });
        }}
        onChange={(style) => {
          trackService.trackEvent('message_color_update', {
            target: 'profile',
            action: style ? 'set' : 'clear',
          });
          diaryService.updateProfileMessageColor(style);
        }}
      />
    </HeaderPage>
  );
}
