import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_SIZE = 256;
export const AVATAR_CONTENT_TYPE = 'image/webp';
export const AVATAR_ALLOWED_MIME = /^image\/(jpeg|png|webp)$/;

const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);
// Rejects decompression bombs: a small file that decodes to a huge bitmap
const MAX_INPUT_PIXELS = 40_000_000;

/**
 * Checks the bytes really are a JPEG/PNG/WebP (the client's Content-Type is
 * not trusted), then crops to a square, resizes and re-encodes as WebP.
 * Re-encoding also strips EXIF data such as GPS location.
 */
export async function processAvatar(input: Buffer): Promise<Buffer> {
  let format: string | undefined;
  try {
    format = (
      await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).metadata()
    ).format;
  } catch {
    throw new BadRequestException('File is not a valid image');
  }
  if (!format || !ALLOWED_FORMATS.has(format)) {
    throw new BadRequestException('Only JPEG, PNG and WebP images are allowed');
  }

  try {
    return await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate() // apply EXIF orientation before it is stripped
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover', position: 'attention' })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new BadRequestException('Could not process image');
  }
}
