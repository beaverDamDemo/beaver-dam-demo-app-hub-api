import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { AVATAR_SIZE, processAvatar } from './avatar-image';

const image = (
  format: 'png' | 'jpeg' | 'webp' | 'gif',
  width = 640,
  height = 480,
) =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 200, g: 80, b: 40 },
    },
  })
    .toFormat(format)
    .toBuffer();

describe('processAvatar', () => {
  it.each(['png', 'jpeg', 'webp'] as const)(
    'turns a %s into a square WebP',
    async (format) => {
      const out = await processAvatar(await image(format));
      const meta = await sharp(out).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.width).toBe(AVATAR_SIZE);
      expect(meta.height).toBe(AVATAR_SIZE);
    },
  );

  it('rejects bytes that are not an image', async () => {
    await expect(
      processAvatar(Buffer.from('<?php echo 1; ?>')),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects image formats outside the allow list', async () => {
    await expect(processAvatar(await image('gif'))).rejects.toThrow(
      'Only JPEG, PNG and WebP images are allowed',
    );
  });

  it('strips metadata such as EXIF', async () => {
    const withExif = await sharp(await image('jpeg'))
      .withMetadata({ exif: { IFD0: { Copyright: 'secret' } } })
      .jpeg()
      .toBuffer();
    expect((await sharp(withExif).metadata()).exif).toBeDefined();

    const out = await processAvatar(withExif);
    expect((await sharp(out).metadata()).exif).toBeUndefined();
  });
});
