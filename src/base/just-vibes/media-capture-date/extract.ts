import { readJpegCaptureDate } from './exif';
import { readMp4CaptureDate } from './mp4';

const JPEG_SOI = 0xffd8;
const FTYP = 0x66747970;

/** 按文件魔数分发到对应格式的解析;格式不支持、无元数据或文件损坏都返回 null。 */
export async function extractCaptureDate(blob: Blob): Promise<Date | null> {
  try {
    const head = new DataView(await blob.slice(0, 12).arrayBuffer());
    if (head.byteLength >= 2 && head.getUint16(0) === JPEG_SOI) {
      return await readJpegCaptureDate(blob);
    }
    if (head.byteLength >= 8 && head.getUint32(4) === FTYP) {
      return await readMp4CaptureDate(blob);
    }
    return null;
  } catch {
    return null;
  }
}
