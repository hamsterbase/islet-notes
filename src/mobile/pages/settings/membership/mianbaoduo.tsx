import { useService } from '@/hooks/use-service';
import { FormPage } from '@/mobile/components/layout/FormPage';
import { HeaderLayoutPage } from '@/mobile/components/layout/HeaderLayoutPage';
import { FormGroup } from '@/mobile/components/WeuiForm';
import { useForm, type FormValues } from '@/mobile/hooks/useForm';
import { useLoadingToast } from '@/mobile/overlay/loadingToast/useLoadingToast';
import { useSuccessToast } from '@/mobile/overlay/successToast/useSuccessToast';
import { useTopTips } from '@/mobile/overlay/topTips/useTopTips';
import { styles } from '@/mobile/styles/ui';
import { MembershipSettings } from '@/mobile/test.id';
import { localize } from '@/nls';
import {
  IMembershipService,
  MEMBERSHIP_STATUS_SWR_KEY,
  type MembershipStatus,
} from '@/services/membership/common/membershipService';
import { parseMembershipSource } from '@/services/membership/common/membershipSource';
import { IHostService } from '@/services/native/common/hostService';
import { ITrackService } from '@/services/track/common/trackService';
import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { mutate } from 'swr';

interface MbdRedeemForm extends FormValues {
  orderId: string;
}

type MbdFailReason = 'invalid_order' | 'already_redeemed' | 'network' | 'unknown';

export function SettingsMembershipMianbaoduoPage() {
  const hostService = useService(IHostService);
  const membershipService = useService(IMembershipService);
  const trackService = useService(ITrackService);
  const location = useLocation();
  const source = parseMembershipSource(location.search);
  const showLoadingToast = useLoadingToast();
  const showSuccessToast = useSuccessToast();
  const showTopTips = useTopTips();
  const [busy, setBusy] = useState(false);
  const mbdForm = useForm<MbdRedeemForm>({
    fields: [
      {
        name: 'orderId',
        label: localize('settings.membership.mbdOrderId', 'Order ID'),
        testId: MembershipSettings.mbdOrderId,
        placeholder: localize('settings.membership.mbdOrderIdPlaceholder', 'Enter order ID'),
        required: true,
      },
    ],
    requiredMessage: (field) =>
      localize('settings.sync.s3.required', '{0} is required.', field.label),
  });

  if (hostService.platform === 'ios') {
    return <Navigate to='/settings/membership' replace />;
  }

  const runAction = async (
    orderId: string,
    action: () => Promise<MembershipStatus>,
    successMessage: string,
  ) => {
    if (busy) return;
    const loadingToast = showLoadingToast();
    setBusy(true);
    try {
      const status = await action();
      await mutate(MEMBERSHIP_STATUS_SWR_KEY, status, { revalidate: false });
      trackService.trackEvent('purchase_success', { channel: 'mbd', source });
      showSuccessToast({ message: successMessage });
      mbdForm.reset();
    } catch (error) {
      const classified = classifyMbdError(error, orderId);
      trackService.trackEvent('purchase_fail', {
        channel: 'mbd',
        source,
        reason: classified.reason,
        ...(classified.rawMessage ? { error_message: classified.rawMessage } : {}),
      });
      showTopTips({
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setBusy(false);
      loadingToast.dispose();
    }
  };

  const redeemMbd = () => {
    if (!mbdForm.verify()) return;
    const orderId = String(mbdForm.values.orderId).trim();
    trackService.trackEvent('mbd_redeem_submit', { source });
    void runAction(
      orderId,
      () => membershipService.redeemMbdOrder(orderId),
      localize('settings.membership.activated', 'Membership activated'),
    );
  };

  return (
    <HeaderLayoutPage
      rootClassName={styles.Page.SurfaceRoot}
      contentClassName={styles.S3SettingsPage.SetupContent}
      pageTestId={MembershipSettings.mbdPage}
      contentTestId={MembershipSettings.mbdContent}
      header={{ tone: 'surface', showBack: true }}
    >
      <FormPage
        title={localize('settings.membership.redeemMbdChannel', 'Redeem MBD')}
        description={localize(
          'settings.membership.mbdRedeemStep',
          'Paste the order ID from your payment record to activate lifetime membership.',
        )}
        actions={[
          {
            label: busy
              ? localize('settings.membership.processing', 'Processing...')
              : localize('settings.membership.redeemMbd', 'Redeem'),
            disabled: busy,
            testId: MembershipSettings.redeemMbd,
            onClick: redeemMbd,
          },
        ]}
      >
        <FormGroup
          title={localize('settings.membership.redeemOrder', 'Redeem order')}
          items={mbdForm.fields}
        />
      </FormPage>
    </HeaderLayoutPage>
  );
}

// 仅用于埋点归因，界面直接透传接口原始报错。
function classifyMbdError(
  error: unknown,
  orderId: string,
): { reason: MbdFailReason; rawMessage: string } {
  const originalMessage = error instanceof Error ? error.message.trim() : String(error).trim();
  // 若接口错误文案回显了用户输入的订单号，埋点前做脱敏替换。
  const rawMessage =
    orderId && originalMessage
      ? originalMessage.split(orderId).join('[redacted]')
      : originalMessage;
  const lower = originalMessage.toLowerCase();

  if (
    error instanceof TypeError ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    /\bnetwork\b/.test(lower) ||
    /\btimeout\b/.test(lower)
  ) {
    return { reason: 'network', rawMessage };
  }
  if (
    /\balready\s+(?:been\s+)?(?:redeemed|used|activated)\b/.test(lower) ||
    originalMessage.includes('已兑换') ||
    originalMessage.includes('已使用')
  ) {
    return { reason: 'already_redeemed', rawMessage };
  }
  if (
    /\binvalid\b/.test(lower) ||
    /\bnot\s+found\b/.test(lower) ||
    originalMessage.includes('无效') ||
    originalMessage.includes('不存在')
  ) {
    return { reason: 'invalid_order', rawMessage };
  }
  return { reason: 'unknown', rawMessage };
}
