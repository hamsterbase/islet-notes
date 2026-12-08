// MP4/MOV(ISO-BMFF)拍摄时间:顶层 box 游走找到 moov,读 mvhd 的 creation_time。

const BOX_MOOV = 0x6d6f6f76;
const BOX_MVHD = 0x6d766864;
/** mvhd 时间纪元是 1904-01-01(UTC),与 Unix 纪元相差的秒数。 */
const MP4_EPOCH_TO_UNIX_SECONDS = 2082844800;
/** moov 只含索引与元数据,远小于此上限;超过按损坏文件处理,避免把大块内容读进内存。 */
const MAX_MOOV_SIZE = 64 * 1024 * 1024;

export async function readMp4CaptureDate(blob: Blob): Promise<Date | null> {
  let offset = 0;
  // 顶层 box 游走:只读各 box 头,按 size 跳过 mdat 等大块内容,直到找到 moov。
  while (offset + 8 <= blob.size) {
    const header = new DataView(
      await blob.slice(offset, Math.min(offset + 16, blob.size)).arrayBuffer(),
    );
    const box = readBoxHeader(header, blob.size - offset);
    if (!box) return null;
    if (box.type === BOX_MOOV) {
      if (box.size - box.headerSize > MAX_MOOV_SIZE) return null;
      const moov = new DataView(
        await blob.slice(offset + box.headerSize, offset + box.size).arrayBuffer(),
      );
      return readMoovCreationDate(moov);
    }
    offset += box.size;
  }
  return null;
}

interface BoxHeader {
  type: number;
  size: number;
  headerSize: number;
}

function readBoxHeader(view: DataView, remaining: number): BoxHeader | null {
  if (view.byteLength < 8) return null;
  let size = view.getUint32(0);
  const type = view.getUint32(4);
  let headerSize = 8;
  if (size === 1) {
    if (view.byteLength < 16) return null;
    size = view.getUint32(8) * 2 ** 32 + view.getUint32(12);
    headerSize = 16;
  } else if (size === 0) {
    size = remaining;
  }
  if (size < headerSize || size > remaining) return null;
  return { type, size, headerSize };
}

/** mvhd 是 moov 的直接子 box,在直接子节点里找即可。 */
function readMoovCreationDate(moov: DataView): Date | null {
  let offset = 0;
  while (offset + 8 <= moov.byteLength) {
    const header = new DataView(
      moov.buffer,
      moov.byteOffset + offset,
      Math.min(16, moov.byteLength - offset),
    );
    const box = readBoxHeader(header, moov.byteLength - offset);
    if (!box) return null;
    if (box.type === BOX_MVHD) {
      return readMvhdCreationDate(moov, offset + box.headerSize, offset + box.size);
    }
    offset += box.size;
  }
  return null;
}

function readMvhdCreationDate(
  moov: DataView,
  payloadStart: number,
  payloadEnd: number,
): Date | null {
  if (payloadEnd > moov.byteLength || payloadStart + 8 > payloadEnd) return null;
  const version = moov.getUint8(payloadStart);
  let creationSeconds: number;
  if (version === 1) {
    if (payloadStart + 12 > payloadEnd) return null;
    creationSeconds = moov.getUint32(payloadStart + 4) * 2 ** 32 + moov.getUint32(payloadStart + 8);
  } else {
    creationSeconds = moov.getUint32(payloadStart + 4);
  }
  const unixMs = (creationSeconds - MP4_EPOCH_TO_UNIX_SECONDS) * 1000;
  // 0 或早于 Unix 纪元视为“未记录”,常见于转码产物。
  if (unixMs <= 0) return null;
  return new Date(unixMs);
}
