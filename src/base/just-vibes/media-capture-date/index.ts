// 从照片/视频原始文件中读取拍摄时间:JPEG 解析 EXIF 的 DateTimeOriginal,
// MP4/MOV 解析 moov/mvhd 的 creation_time;识别不出一律返回 null,不抛错。
export { extractCaptureDate } from './extract';
