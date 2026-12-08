// JPEG 拍摄时间:逐段扫描找到 EXIF APP1,解析其中 TIFF 结构的 Exif IFD。

const SOS = 0xffda;
const EOI = 0xffd9;
const APP1 = 0xffe1;
/** "Exif\0\0",APP1 段里 TIFF 数据前的固定头。 */
const EXIF_HEADER = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00];

const TIFF_LITTLE_ENDIAN = 0x4949;
const TIFF_BIG_ENDIAN = 0x4d4d;
const TYPE_ASCII = 2;
const TYPE_LONG = 4;

const TAG_EXIF_IFD_POINTER = 0x8769;
const TAG_DATE_TIME_ORIGINAL = 0x9003;
const TAG_DATE_TIME_DIGITIZED = 0x9004;
const TAG_OFFSET_TIME_ORIGINAL = 0x9011;
const TAG_OFFSET_TIME_DIGITIZED = 0x9012;

export async function readJpegCaptureDate(blob: Blob): Promise<Date | null> {
  const tiff = await findExifTiff(blob);
  if (!tiff) return null;
  return readTiffCaptureDate(tiff);
}

/** 逐段扫描 JPEG:只按需读段头和 APP1 内容,不把整个文件读进内存。 */
async function findExifTiff(blob: Blob): Promise<DataView | null> {
  let offset = 2;
  while (offset + 4 <= blob.size) {
    const header = new DataView(await blob.slice(offset, offset + 4).arrayBuffer());
    if (header.byteLength < 4 || header.getUint8(0) !== 0xff) return null;
    const marker = header.getUint16(0);
    if (marker === SOS || marker === EOI) return null;
    const length = header.getUint16(2);
    if (length < 2) return null;
    if (marker === APP1) {
      const payload = new DataView(await blob.slice(offset + 4, offset + 2 + length).arrayBuffer());
      if (hasExifHeader(payload)) {
        return new DataView(payload.buffer, EXIF_HEADER.length);
      }
    }
    offset += 2 + length;
  }
  return null;
}

function hasExifHeader(payload: DataView): boolean {
  if (payload.byteLength < EXIF_HEADER.length) return false;
  return EXIF_HEADER.every((byte, index) => payload.getUint8(index) === byte);
}

/** TIFF 结构:IFD0 里的 ExifIFD 指针 → Exif IFD 里的拍摄时间与时区偏移。 */
function readTiffCaptureDate(tiff: DataView): Date | null {
  if (tiff.byteLength < 8) return null;
  const byteOrder = tiff.getUint16(0);
  const littleEndian = byteOrder === TIFF_LITTLE_ENDIAN;
  if (!littleEndian && byteOrder !== TIFF_BIG_ENDIAN) return null;
  if (tiff.getUint16(2, littleEndian) !== 42) return null;
  const ifd0Offset = tiff.getUint32(4, littleEndian);
  const exifIfdOffset = readLongEntry(tiff, ifd0Offset, TAG_EXIF_IFD_POINTER, littleEndian);
  if (exifIfdOffset === null) return null;
  const original = readAsciiEntry(tiff, exifIfdOffset, TAG_DATE_TIME_ORIGINAL, littleEndian);
  if (original) {
    return composeExifDate(
      original,
      readAsciiEntry(tiff, exifIfdOffset, TAG_OFFSET_TIME_ORIGINAL, littleEndian),
    );
  }
  const digitized = readAsciiEntry(tiff, exifIfdOffset, TAG_DATE_TIME_DIGITIZED, littleEndian);
  if (digitized) {
    return composeExifDate(
      digitized,
      readAsciiEntry(tiff, exifIfdOffset, TAG_OFFSET_TIME_DIGITIZED, littleEndian),
    );
  }
  return null;
}

interface IfdEntry {
  type: number;
  count: number;
  /** value 字段自身在 TIFF 里的偏移;是内联值还是指针由类型和长度决定。 */
  valueOffset: number;
}

function findIfdEntry(
  tiff: DataView,
  ifdOffset: number,
  tag: number,
  littleEndian: boolean,
): IfdEntry | null {
  if (ifdOffset + 2 > tiff.byteLength) return null;
  const count = tiff.getUint16(ifdOffset, littleEndian);
  for (let index = 0; index < count; index++) {
    const entryOffset = ifdOffset + 2 + index * 12;
    if (entryOffset + 12 > tiff.byteLength) return null;
    if (tiff.getUint16(entryOffset, littleEndian) !== tag) continue;
    return {
      type: tiff.getUint16(entryOffset + 2, littleEndian),
      count: tiff.getUint32(entryOffset + 4, littleEndian),
      valueOffset: entryOffset + 8,
    };
  }
  return null;
}

function readLongEntry(
  tiff: DataView,
  ifdOffset: number,
  tag: number,
  littleEndian: boolean,
): number | null {
  const entry = findIfdEntry(tiff, ifdOffset, tag, littleEndian);
  if (!entry || entry.type !== TYPE_LONG || entry.count !== 1) return null;
  return tiff.getUint32(entry.valueOffset, littleEndian);
}

/** 读 ASCII 条目;超过 4 字节(含结尾 \0)时 value 字段是指向字符串的偏移。 */
function readAsciiEntry(
  tiff: DataView,
  ifdOffset: number,
  tag: number,
  littleEndian: boolean,
): string | null {
  const entry = findIfdEntry(tiff, ifdOffset, tag, littleEndian);
  if (!entry || entry.type !== TYPE_ASCII || entry.count < 1) return null;
  const start =
    entry.count > 4 ? tiff.getUint32(entry.valueOffset, littleEndian) : entry.valueOffset;
  const end = start + entry.count;
  if (end > tiff.byteLength) return null;
  let text = '';
  for (let index = start; index < end; index++) {
    const code = tiff.getUint8(index);
    if (code === 0) break;
    text += String.fromCharCode(code);
  }
  return text;
}

/** EXIF 时间是不带时区的字符串;有 OffsetTime 时按其时区换算,否则按设备本地时区解释。 */
function composeExifDate(dateText: string, offsetText: string | null): Date | null {
  const match = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(dateText.trim());
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  if (year < 1970 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (hour > 23 || minute > 59 || second > 60) return null;
  const offsetMatch = offsetText ? /^([+-])(\d{2}):(\d{2})$/.exec(offsetText.trim()) : null;
  if (offsetMatch) {
    const sign = offsetMatch[1] === '-' ? -1 : 1;
    const offsetMinutes = sign * (Number(offsetMatch[2]) * 60 + Number(offsetMatch[3]));
    return new Date(Date.UTC(year, month - 1, day, hour, minute, second) - offsetMinutes * 60_000);
  }
  return new Date(year, month - 1, day, hour, minute, second);
}
