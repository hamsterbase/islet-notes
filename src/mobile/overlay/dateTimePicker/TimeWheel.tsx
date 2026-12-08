import { styles } from '@/mobile/styles/ui';
import React, { useCallback, useEffect, useRef } from 'react';
import { ITEM_HEIGHT, PAD, ROWS, type WheelType } from './dateTimePickerUtils';

// 不用 CSS scroll-snap:Android WebView 对 mandatory 吸附会吞掉惯性滑动,手感是"一滚就被吸住"。
// 改为自由滚动,滚动事件停止 150ms 视为落定,由 JS 平滑对齐到最近一行;
// 手指仍按住时不落定,避免和拖拽手势对抗。不依赖 scrollend(老版本 WebView 不支持)。
const SETTLE_DELAY_MS = 150;

interface TimeWheelProps {
  type: WheelType;
  ariaLabel: string;
  testId?: string;
  values: number[];
  value: number;
  formatValue: (type: WheelType, value: number) => string;
  onSettle: (type: WheelType, value: number) => void;
}

export function TimeWheel({
  type,
  ariaLabel,
  testId,
  values,
  value,
  formatValue,
  onSettle,
}: TimeWheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number>();
  const raf = useRef<number>();
  const dragging = useRef(false);
  // 程序化滚动的目标值;value 回流触发 effect 时据此跳过重定位,避免瞬移打断进行中的平滑滚动
  const animatingTo = useRef<number | null>(null);

  const applyCurve = useCallback(() => {
    const el = ref.current;
    const list = listRef.current;
    if (!el || !list) return;
    const center = el.scrollTop + (ROWS * ITEM_HEIGHT) / 2;
    const { children } = list;
    // 行高固定,按索引推算每项位置,滚动帧内不做布局读取
    for (let index = PAD; index < children.length - PAD; index += 1) {
      const item = children[index] as HTMLElement;
      const itemCenter = index * ITEM_HEIGHT + ITEM_HEIGHT / 2;
      const distance = (itemCenter - center) / ITEM_HEIGHT;
      const absDistance = Math.abs(distance);
      if (absDistance > PAD + 0.5) {
        item.style.opacity = '0';
        continue;
      }
      const rotation = Math.max(-60, Math.min(60, distance * -20));
      item.style.transform = `rotateX(${rotation}deg)`;
      item.style.opacity = String(Math.max(0, 1 - absDistance * 0.28));
    }
  }, []);

  const scrollToValue = useCallback(
    (nextValue: number, behavior: ScrollBehavior = 'auto') => {
      const el = ref.current;
      if (!el) return;
      const index = Math.max(0, values.indexOf(nextValue));
      animatingTo.current = nextValue;
      el.scrollTo({ top: index * ITEM_HEIGHT, behavior });
      requestAnimationFrame(applyCurve);
    },
    [applyCurve, values],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const index = Math.max(0, values.indexOf(value));
    // 已停在目标行(用户滚动落定后 value 回流)或正在滚向目标值时,重定位只会打断动画造成回跳
    if (Math.round(el.scrollTop / ITEM_HEIGHT) === index || animatingTo.current === value) {
      requestAnimationFrame(applyCurve);
      return;
    }
    scrollToValue(value);
  }, [applyCurve, scrollToValue, value, values]);

  useEffect(() => {
    return () => {
      if (settleTimer.current) window.clearTimeout(settleTimer.current);
      if (raf.current) window.cancelAnimationFrame(raf.current);
    };
  }, []);

  const armSettle = () => {
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const index = Math.max(
        0,
        Math.min(values.length - 1, Math.round(el.scrollTop / ITEM_HEIGHT)),
      );
      const nextValue = values[index] ?? value;
      // 已对齐时不再发起滚动,避免多一轮 scroll → settle 循环
      if (Math.abs(el.scrollTop - index * ITEM_HEIGHT) > 0.5) {
        scrollToValue(nextValue, 'smooth');
      }
      onSettle(type, nextValue);
    }, SETTLE_DELAY_MS);
  };

  const handleScroll = () => {
    if (raf.current) window.cancelAnimationFrame(raf.current);
    raf.current = window.requestAnimationFrame(applyCurve);
    if (dragging.current) return;
    armSettle();
  };

  const handleTouchStart = () => {
    dragging.current = true;
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
  };

  const handleTouchEnd = () => {
    dragging.current = false;
    // 松手后可能不再有滚动事件(无惯性的缓慢拖拽),必须在这里补一次落定
    armSettle();
  };

  const handleItemClick = (nextValue: number) => {
    scrollToValue(nextValue, 'smooth');
    onSettle(type, nextValue);
  };

  return (
    <div
      ref={ref}
      className={styles.DateTimePicker.Wheel}
      role='listbox'
      aria-label={ariaLabel}
      tabIndex={0}
      data-test-id={testId}
      onScroll={handleScroll}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div ref={listRef} className={styles.DateTimePicker.WheelList}>
        {Array.from({ length: PAD }).map((_, index) => (
          <div key={`start-${index}`} className={styles.DateTimePicker.WheelSpacer} />
        ))}
        {values.map((item) => (
          <div
            key={item}
            className={styles.DateTimePicker.WheelItem}
            role='option'
            aria-selected={item === value}
            data-wheel-item
            data-wheel-value={item}
            onClick={() => handleItemClick(item)}
          >
            {formatValue(type, item)}
          </div>
        ))}
        {Array.from({ length: PAD }).map((_, index) => (
          <div key={`end-${index}`} className={styles.DateTimePicker.WheelSpacer} />
        ))}
      </div>
    </div>
  );
}
