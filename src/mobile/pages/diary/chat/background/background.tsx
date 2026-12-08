import { getNotebookById } from '@/core/diary/selectors';
import { useService } from '@/hooks/use-service';
import { HeaderPage } from '@/mobile/components/layout/HeaderPage';
import { CellListGroup } from '@/mobile/components/CellList';
import { useDiaryModel } from '@/mobile/hooks/useDiaryModel';
import { useMembershipStatus } from '@/mobile/hooks/useMembershipStatus';
import { usePickNotebookImageFromAlbum } from '@/mobile/hooks/usePickNotebookImageFromAlbum';
import { useDialog } from '@/mobile/overlay/dialog/useDialog';
import { DiarySettings } from '@/mobile/test.id';
import { localize } from '@/nls';
import { IDiaryService } from '@/services/diary/common/diaryService';
import { buildMembershipPath } from '@/services/membership/common/membershipSource';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { ITrackService } from '@/services/track/common/trackService';
import React, { useCallback } from 'react';
import { Navigate, useParams } from 'react-router';

export function DiaryChatBackgroundPage() {
  const { notebookId } = useParams();
  const model = useDiaryModel();
  const diaryService = useService(IDiaryService);
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const showDialog = useDialog();
  const {
    status: membershipStatus,
    data: resolvedMembershipStatus,
    isLoading: membershipLoading,
  } = useMembershipStatus();
  const membershipStatusPending = membershipLoading || !resolvedMembershipStatus;
  const notebook = notebookId ? getNotebookById(model, notebookId) : undefined;

  const handlePickSuccess = useCallback(
    (attachment: { id: string }, pickedNotebookId: string) => {
      trackService.trackEvent('chat_background_update', { action: 'set' });
      diaryService.updateNotebookChatBackground(pickedNotebookId, attachment.id);
      navigationService.goBack({ fallbackPath: `/diary/${pickedNotebookId}/settings` });
    },
    [diaryService, navigationService, trackService],
  );
  const backgroundPicker = usePickNotebookImageFromAlbum({
    notebookId,
    onSuccess: handlePickSuccess,
  });

  const selectFromAlbum = () => {
    if (membershipStatusPending) return;
    if (!membershipStatus.active) {
      trackService.trackEvent('paywall_trigger', { source: 'chat_background' });
      showDialog({
        title: localize('diary.chatBackground', 'Chat background'),
        message: localize(
          'diary.chatBackground.memberOnly',
          'Chat background is a membership feature. Get membership to set a chat background.',
        ),
        confirmLabel: localize('diary.chatBackground.goPurchase', 'Get membership'),
        cancelLabel: localize('common.cancel', 'Cancel'),
        tone: 'primary',
        rootTestId: DiarySettings.chatBackgroundVipDialog,
        confirmTestId: DiarySettings.chatBackgroundVipConfirm,
        cancelTestId: DiarySettings.chatBackgroundVipCancel,
        onConfirm: () =>
          navigationService.navigate({ path: buildMembershipPath('chat_background') }),
      });
      return;
    }
    void backgroundPicker.pick();
  };

  const clearBackground = () => {
    if (!notebookId) return;
    if (!notebook?.chatBackgroundAttachmentId) {
      navigationService.goBack({ fallbackPath: `/diary/${notebookId}/settings` });
      return;
    }
    trackService.trackEvent('chat_background_update', { action: 'clear' });
    diaryService.updateNotebookChatBackground(notebookId, undefined);
    navigationService.goBack({ fallbackPath: `/diary/${notebookId}/settings` });
  };

  if (!notebook || !notebookId) return <Navigate to='/diaries' replace />;

  return (
    <HeaderPage
      pageTestId={DiarySettings.chatBackgroundPage}
      contentTestId={DiarySettings.chatBackgroundContent}
      header={{ title: localize('diary.chatBackground', 'Chat background'), showBack: true }}
    >
      <CellListGroup
        items={[
          {
            type: 'action',
            label: localize('diary.chatBackground.selectFromAlbum', 'Choose from album'),
            testId: DiarySettings.chatBackgroundSelectAlbum,
            disabled: backgroundPicker.uploading || membershipStatusPending,
            onClick: selectFromAlbum,
          },
          {
            type: 'action',
            label: localize('diary.chatBackground.clear', 'Clear background'),
            testId: DiarySettings.chatBackgroundClear,
            danger: true,
            onClick: clearBackground,
          },
        ]}
      />
    </HeaderPage>
  );
}
