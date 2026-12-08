import { APP_VERSION, PROJECT_COMMIT_HASH } from '@/base/common/version';
import { localize } from '@/nls';
import { CellListGroup } from '@/mobile/components/CellList';
import { HeaderPage } from '@/mobile/components/layout/HeaderPage';
import { useDialog } from '@/mobile/overlay/dialog/useDialog';
import { useLoadingToast } from '@/mobile/overlay/loadingToast/useLoadingToast';
import { useSuccessToast } from '@/mobile/overlay/successToast/useSuccessToast';
import { useTopTips } from '@/mobile/overlay/topTips/useTopTips';
import { exitExperienceMode, isExperienceMode } from '@/mobile/utils/experienceMode';
import { Settings } from '@/mobile/test.id';
import { styles } from '@/mobile/styles/ui';
import { useService } from '@/hooks/use-service';
import { useWatchEvent } from '@/hooks/use-watch-event';
import { usePreference } from '@/mobile/hooks/usePreference';
import { IAppUpdateService } from '@/services/appUpdate/common/appUpdateService';
import { IDiaryService } from '@/services/diary/common/diaryService';
import { IFileAssetService } from '@/services/fileAsset/common/fileAssetService';
import { buildMembershipPath } from '@/services/membership/common/membershipSource';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { IHostService } from '@/services/native/common/hostService';
import { AnalyticsEnabledPreference } from '@/services/preferences/common/appPreferences';
import { ITrackService } from '@/services/track/common/trackService';
import React from 'react';
import { clearExperienceSeedMarker, writeExperienceTestData } from './experienceSeedData';

export function SettingsPage() {
  const navigationService = useService(INavigationService);
  const diaryService = useService(IDiaryService);
  const fileAssetService = useService(IFileAssetService);
  const hostService = useService(IHostService);
  const appUpdateService = useService(IAppUpdateService);
  const trackService = useService(ITrackService);
  const showDialog = useDialog();
  const showLoadingToast = useLoadingToast();
  const showSuccessToast = useSuccessToast();
  const showTopTips = useTopTips();
  const experienceMode = isExperienceMode();
  const [analyticsEnabled, setAnalyticsEnabled] = usePreference(AnalyticsEnabledPreference);
  useWatchEvent(appUpdateService.onDidChange);

  const checkUpdates = async () => {
    const result = await appUpdateService.check(true);
    if (!result) return;
    if (result.status === 'disabled') {
      showTopTips({
        message: localize(
          'updates.disabled',
          'This copy of the app has no active update source. Install the signed release to receive updates.',
        ),
      });
    } else if (result.status === 'not-available') {
      showSuccessToast({
        message: localize('updates.notAvailable', 'Already on the latest version.'),
      });
    } else if (result.status === 'error') {
      showTopTips({
        message: localize(
          'updates.checkFailed',
          'Could not check for updates. {0}',
          result.message,
        ),
      });
    }
  };

  const seedExperienceData = async () => {
    const loadingToast = showLoadingToast({
      message: localize('settings.experience.seedWriting', 'Adding sample data...'),
    });
    try {
      const added = await writeExperienceTestData(diaryService, fileAssetService);
      showSuccessToast({
        message: added
          ? localize('settings.experience.seedDone', 'Sample data added')
          : localize('settings.experience.seedExists', 'Sample data already exists'),
      });
    } catch {
      showSuccessToast({
        message: localize('settings.experience.seedFailed', 'Could not add sample data'),
      });
    } finally {
      loadingToast.dispose();
    }
  };

  return (
    <HeaderPage
      pageTestId={Settings.preferencesPage}
      contentTestId={Settings.preferencesContent}
      header={{ title: localize('settings.title', 'Settings'), showBack: true }}
    >
      <CellListGroup
        items={[
          {
            hide: experienceMode,
            label: localize('settings.s3', 'Cloud Sync'),
            testId: Settings.s3,
            onClick: () => navigationService.navigate({ path: '/settings/s3' }),
          },
          {
            label: localize('settings.membership', 'Membership'),
            testId: Settings.membership,
            onClick: () => {
              trackService.trackEvent('paywall_trigger', { source: 'settings' });
              navigationService.navigate({ path: buildMembershipPath('settings') });
            },
          },
          {
            label: localize('settings.import.title', 'Import'),
            testId: Settings.import,
            onClick: () => navigationService.navigate({ path: '/settings/import' }),
          },
          {
            label: localize('settings.language', 'Language'),
            right: { type: 'value', text: globalThis.language },
            testId: Settings.language,
            onClick: () => navigationService.navigate({ path: '/settings/language' }),
          },
          {
            label: localize('settings.display', 'Display settings'),
            testId: Settings.display,
            onClick: () => navigationService.navigate({ path: '/settings/display' }),
          },
          {
            // 依赖系统身份验证能力，仅原生端展示入口。
            hide: !hostService.caniuse('deviceAuth'),
            label: localize('settings.authentication', 'Authentication'),
            testId: Settings.authentication,
            onClick: () => navigationService.navigate({ path: '/settings/authentication' }),
          },
          {
            type: 'switch',
            label: localize('settings.analytics', 'Anonymous usage analytics'),
            checked: analyticsEnabled,
            testId: Settings.analytics,
            onChange: (checked) => void setAnalyticsEnabled(checked),
          },
          {
            label: localize('settings.version', 'Version'),
            right: {
              type: 'value',
              text: `${appUpdateService.currentVersion ?? APP_VERSION} ${PROJECT_COMMIT_HASH.slice(0, 7)}`,
            },
            testId: Settings.version,
          },
          {
            hide: !appUpdateService.supported,
            key: 'check-updates',
            label: appUpdateService.checking
              ? localize('updates.checking', 'Checking for updates...')
              : localize('updates.checkNow', 'Check for updates'),
            disabled: appUpdateService.checking,
            testId: Settings.checkUpdates,
            onClick: () => void checkUpdates(),
          },
          {
            hide: !appUpdateService.supported,
            key: 'automatic-updates',
            type: 'switch',
            label: localize('updates.automatic', 'Automatically check for updates'),
            checked: appUpdateService.automatic,
            disabled: !appUpdateService.canCheckUpdates,
            testId: Settings.automaticUpdates,
            onChange: (checked) => void appUpdateService.setAutomatic(checked),
          },
        ]}
      />
      <CellListGroup
        className={styles.Common.SectionGap}
        items={[
          {
            label: localize('settings.aiConfig', 'AI settings'),
            testId: Settings.ai,
            onClick: () => navigationService.navigate({ path: '/settings/ai' }),
          },
        ]}
      />
      {experienceMode && (
        <CellListGroup
          className={styles.Common.SectionGap}
          items={[
            {
              type: 'action',
              danger: true,
              label: localize('settings.experience.exit', 'Exit experience mode'),
              testId: Settings.exitExperience,
              onClick: () =>
                showDialog({
                  message: localize(
                    'settings.experience.exitConfirm',
                    'Exit experience mode? Data from this session will be cleared.',
                  ),
                  confirmLabel: localize('settings.experience.exitAction', 'Exit experience mode'),
                  cancelLabel: localize('common.cancel', 'Cancel'),
                  rootTestId: Settings.exitExperienceDialog,
                  confirmTestId: Settings.exitExperienceConfirm,
                  cancelTestId: Settings.exitExperienceCancel,
                  onConfirm: () => {
                    clearExperienceSeedMarker();
                    exitExperienceMode();
                  },
                }),
            },
            {
              type: 'action',
              label: localize('settings.experience.seedData', 'Add sample data'),
              testId: Settings.seedExperienceData,
              onClick: seedExperienceData,
            },
          ]}
        />
      )}
    </HeaderPage>
  );
}
