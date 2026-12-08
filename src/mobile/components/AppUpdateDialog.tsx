import { useService } from '@/hooks/use-service';
import { useWatchEvent } from '@/hooks/use-watch-event';
import { useTopTips } from '@/mobile/overlay/topTips/useTopTips';
import { cx, styles, zIndex } from '@/mobile/styles/ui';
import { AppUpdate } from '@/mobile/test.id';
import { localize } from '@/nls';
import { IAppLockService } from '@/services/appLock/common/appLockService';
import { IAppUpdateService } from '@/services/appUpdate/common/appUpdateService';
import { INavigationService } from '@/services/navigationService/common/navigationService';
import { ITrackService } from '@/services/track/common/trackService';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

/** Android 新版安装包提示弹窗：确认跳转浏览器下载，点击「忽略此版本」持久忽略，遮罩与返回键仅关闭本次提示。 */
export function AppUpdateDialog() {
  const appUpdateService = useService(IAppUpdateService);
  const appLockService = useService(IAppLockService);
  const navigationService = useService(INavigationService);
  const trackService = useService(ITrackService);
  const location = useLocation();
  const showTopTips = useTopTips();
  useWatchEvent(appUpdateService.onDidChange);
  useWatchEvent(appLockService.onDidChange);
  const [opening, setOpening] = useState(false);
  const trackedPromptKeyRef = useRef<string>();

  const { prompt, currentVersion } = appUpdateService;
  // 等根路由重定向落地且应用解锁后再展示，避免冷启动路由重定向或锁屏覆盖期间抢占/错位返回键。
  const visible = Boolean(prompt) && !appLockService.locked && location.pathname !== '/';

  useEffect(() => {
    if (!visible || !prompt) {
      trackedPromptKeyRef.current = undefined;
      return;
    }
    const promptKey = `${prompt.source}:${prompt.version}`;
    if (trackedPromptKeyRef.current === promptKey) return;
    trackedPromptKeyRef.current = promptKey;
    trackService.trackEvent('app_update_dialog_view', {
      source: prompt.source,
      target_version: prompt.version,
    });
  }, [visible, prompt, trackService]);

  const dismiss = useCallback(() => {
    if (opening) return;
    if (prompt) {
      trackService.trackEvent('app_update_dialog_click', {
        action: 'dismiss',
        source: prompt.source,
        target_version: prompt.version,
      });
    }
    appUpdateService.dismissPrompt();
  }, [appUpdateService, opening, prompt, trackService]);

  const ignore = useCallback(() => {
    if (opening) return;
    if (prompt) {
      trackService.trackEvent('app_update_dialog_click', {
        action: 'ignore',
        source: prompt.source,
        target_version: prompt.version,
      });
    }
    void appUpdateService.ignorePrompt();
  }, [appUpdateService, opening, prompt, trackService]);

  useEffect(() => {
    if (!visible) return;
    const listener = navigationService.listenBackButton(dismiss);
    return () => listener.dispose();
  }, [visible, dismiss, navigationService, location.pathname, location.search]);

  if (!visible || !prompt) return null;

  const confirm = async () => {
    if (opening) return;
    trackService.trackEvent('app_update_dialog_click', {
      action: 'download',
      source: prompt.source,
      target_version: prompt.version,
    });
    setOpening(true);
    try {
      await appUpdateService.acceptPrompt();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      showTopTips({ message });
    } finally {
      setOpening(false);
    }
  };

  const description = currentVersion
    ? localize(
        'updates.apkPromptDescription',
        'Current version: {0}. Opens the new APK download link in your browser.',
        currentVersion,
      )
    : localize(
        'updates.apkPromptDescriptionFallback',
        'Opens the new APK download link in your browser.',
      );

  return (
    <div
      className={styles.Dialog.Root}
      role='alertdialog'
      aria-modal='true'
      data-test-id={AppUpdate.dialog}
      style={{ zIndex: zIndex.dialog }}
    >
      <div className={styles.Dialog.Backdrop} aria-hidden='true' onClick={dismiss} />
      <div className={styles.Dialog.Dialog} data-test-id={AppUpdate.dialogPanel}>
        <div className={styles.Dialog.Title}>
          {localize('updates.available', 'New version {0}', prompt.version)}
        </div>
        <div className={styles.Dialog.MessageWithTitle}>{description}</div>
        <div className={styles.Dialog.Actions}>
          <button
            className={styles.Dialog.CancelButton}
            type='button'
            disabled={opening}
            data-test-id={AppUpdate.ignore}
            onClick={ignore}
          >
            {localize('updates.ignoreVersion', 'Ignore this version')}
          </button>
          <button
            className={cx(styles.Dialog.ConfirmButton, styles.Dialog.ConfirmPrimary)}
            type='button'
            disabled={opening}
            data-test-id={AppUpdate.accept}
            onClick={() => void confirm()}
          >
            {localize('updates.downloadApk', 'Download APK')}
          </button>
        </div>
      </div>
    </div>
  );
}
