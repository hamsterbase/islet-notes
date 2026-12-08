import { useService } from '@/hooks/use-service';
import { useWatchEvent } from '@/hooks/use-watch-event';
import { ImageLoadingSpinner } from '@/mobile/components/image/ImageLoadingSpinner';
import { useBackButton } from '@/mobile/hooks/useBackButton';
import { DiaryChat } from '@/mobile/test.id';
import { styles } from '@/mobile/styles/ui';
import { OverlayEnum } from '@/services/overlay/common/overlayEnum';
import { IWorkbenchOverlayService } from '@/services/overlay/common/WorkbenchOverlayService';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PhotoSlider } from 'react-photo-view';
import type { DataType } from 'react-photo-view/dist/types';
import { ImagePreviewController } from './ImagePreviewController';
import { PreviewOverlay } from './PreviewOverlay';

export function ImagePreview() {
  const workbenchOverlayService = useService(IWorkbenchOverlayService);
  useWatchEvent(workbenchOverlayService.onOverlayChange);
  const controller = workbenchOverlayService.getOverlay<ImagePreviewController>(
    OverlayEnum.imagePreview,
  );
  useWatchEvent(controller?.onStatusChange);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const reportedImageLoads = useRef(new WeakMap<HTMLImageElement, string>());
  const handleClose = useCallback(() => {
    controller?.close();
  }, [controller]);
  useBackButton(controller ? handleClose : undefined);

  useEffect(() => {
    if (!portalContainer || !controller?.visible) return;
    // 缓存图片可能早于预览库的挂载 effect 触发 load；在子组件挂载后补报已完成的加载。
    // 控制器更新图片或切换索引时也需要检查，因此每次渲染后执行。
    for (const image of portalContainer.querySelectorAll<HTMLImageElement>(
      `img.${styles.ImagePreview.Photo}`,
    )) {
      if (
        image.complete &&
        image.naturalWidth > 0 &&
        image.naturalHeight > 0 &&
        reportedImageLoads.current.get(image) !== image.src
      ) {
        reportedImageLoads.current.set(image, image.src);
        image.dispatchEvent(new Event('load'));
      }
    }
  });

  if (!controller) return null;

  const images: DataType[] = controller.previewImages.map((image) => ({
    key: image.attachment.id,
    src: image.src,
    originRef: image.originRef,
    overlay: <PreviewOverlay status={image.status} />,
  }));

  return (
    <div
      ref={setPortalContainer}
      className={styles.ImagePreview.Portal}
      data-test-id={DiaryChat.imagePreviewOverlay}
      style={{ zIndex: controller.zIndex }}
    >
      {portalContainer && (
        <PhotoSlider
          images={images}
          visible={controller.visible}
          index={controller.index}
          onIndexChange={(index) => controller.setIndex(index)}
          onClose={handleClose}
          afterClose={() => controller.dispose()}
          maskOpacity={0.92}
          photoClosable
          photoClassName={styles.ImagePreview.Photo}
          overlayRender={({ overlay }) => overlay}
          loadingElement={
            <span className={styles.ImagePreview.SpinnerBox}>
              <ImageLoadingSpinner className={styles.ImagePreview.Spinner} tone='light' />
            </span>
          }
          portalContainer={portalContainer}
        />
      )}
    </div>
  );
}
