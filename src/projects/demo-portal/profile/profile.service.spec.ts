import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import sharp from 'sharp';
import { ProfileService } from './profile.service';
import { AvatarStorageService } from './avatar-storage.service';
import { PrismaService } from '../../../prisma/prisma.service';

const user = {
  id: 7,
  email: 'pilot@example.com',
  displayName: 'Maverick',
  jobTitle: null,
  location: null,
  bio: null,
  avatarKey: null as string | null,
  createdAt: new Date('2026-01-02T03:04:05Z'),
};

function setup(opts: { configured?: boolean; avatarKey?: string | null } = {}) {
  const stored = { ...user, avatarKey: opts.avatarKey ?? null };
  const prisma = {
    demoPortalUser: {
      findUnique: jest.fn().mockImplementation(() => Promise.resolve(stored)),
      update: jest
        .fn()
        .mockImplementation(({ data }: { data: Partial<typeof stored> }) => {
          Object.assign(stored, data);
          return Promise.resolve(stored);
        }),
    },
    demoPortalTodo: {
      count: jest
        .fn()
        .mockImplementation(({ where }: { where: { completed?: boolean } }) =>
          Promise.resolve(where.completed ? 2 : 5),
        ),
    },
  };
  const storage = {
    isConfigured: jest.fn().mockReturnValue(opts.configured ?? true),
    put: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
    getUrl: jest
      .fn()
      .mockImplementation((key: string) =>
        Promise.resolve(`https://signed.example/${key}`),
      ),
  };
  const service = new ProfileService(
    prisma as unknown as PrismaService,
    storage as unknown as AvatarStorageService,
  );
  return { service, prisma, storage, stored };
}

const png = () =>
  sharp({
    create: { width: 300, height: 200, channels: 3, background: '#336699' },
  })
    .png()
    .toBuffer();

describe('ProfileService', () => {
  describe('getProfile', () => {
    it('returns profile fields, stats and no password', async () => {
      const { service } = setup();
      const profile = await service.getProfile(7);

      expect(profile).toEqual({
        id: 7,
        email: 'pilot@example.com',
        displayName: 'Maverick',
        jobTitle: null,
        location: null,
        bio: null,
        avatarUrl: null,
        memberSince: user.createdAt,
        stats: { todos: 5, completedTodos: 2 },
      });
      expect(profile).not.toHaveProperty('password');
      expect(profile).not.toHaveProperty('avatarKey');
    });

    it('signs a URL for the stored avatar', async () => {
      const { service } = setup({ avatarKey: 'demo-portal/avatars/7/a.webp' });
      const profile = await service.getProfile(7);
      expect(profile.avatarUrl).toBe(
        'https://signed.example/demo-portal/avatars/7/a.webp',
      );
    });

    it('throws 404 for an unknown user', async () => {
      const { service, prisma } = setup();
      prisma.demoPortalUser.findUnique.mockResolvedValue(null);
      await expect(service.getProfile(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProfile', () => {
    it('updates only the fields sent and clears empty strings', async () => {
      const { service, prisma } = setup();
      await service.updateProfile(7, { jobTitle: 'Tank commander', bio: '' });

      expect(prisma.demoPortalUser.update).toHaveBeenCalledWith({
        where: { id: 7 },
        data: { jobTitle: 'Tank commander', bio: null },
      });
    });
  });

  describe('uploadAvatar', () => {
    it('stores a resized WebP under a new key and deletes the old one', async () => {
      const { service, storage, stored } = setup({
        avatarKey: 'demo-portal/avatars/7/old.webp',
      });

      const profile = await service.uploadAvatar(7, await png());

      const [key, body, type] = storage.put.mock.calls[0] as [
        string,
        Buffer,
        string,
      ];
      expect(key).toMatch(/^demo-portal\/avatars\/7\/[0-9a-f-]{36}\.webp$/);
      expect(type).toBe('image/webp');
      expect((await sharp(body).metadata()).width).toBe(256);
      expect(stored.avatarKey).toBe(key);
      expect(storage.delete).toHaveBeenCalledWith(
        'demo-portal/avatars/7/old.webp',
      );
      expect(profile.avatarUrl).toBe(`https://signed.example/${key}`);
    });

    it('returns 503 when storage is not configured', async () => {
      const { service, storage } = setup({ configured: false });
      await expect(service.uploadAvatar(7, await png())).rejects.toThrow(
        ServiceUnavailableException,
      );
      expect(storage.put).not.toHaveBeenCalled();
    });

    it('does not upload anything when the file is not an image', async () => {
      const { service, storage } = setup();
      await expect(
        service.uploadAvatar(7, Buffer.from('not an image')),
      ).rejects.toThrow('File is not a valid image');
      expect(storage.put).not.toHaveBeenCalled();
    });

    it('removes the new object when saving to the database fails', async () => {
      const { service, prisma, storage } = setup();
      prisma.demoPortalUser.update.mockRejectedValue(new Error('db down'));

      await expect(service.uploadAvatar(7, await png())).rejects.toThrow(
        'db down',
      );
      const [key] = storage.put.mock.calls[0] as [string];
      expect(storage.delete).toHaveBeenCalledWith(key);
    });

    it('still succeeds when the old avatar cannot be deleted', async () => {
      const { service, storage } = setup({ avatarKey: 'old.webp' });
      storage.delete.mockRejectedValue(new Error('S3 hiccup'));
      await expect(service.uploadAvatar(7, await png())).resolves.toBeDefined();
    });
  });

  describe('deleteAvatar', () => {
    it('clears the key and deletes the object', async () => {
      const { service, storage, stored } = setup({ avatarKey: 'old.webp' });
      const profile = await service.deleteAvatar(7);

      expect(stored.avatarKey).toBeNull();
      expect(storage.delete).toHaveBeenCalledWith('old.webp');
      expect(profile.avatarUrl).toBeNull();
    });

    it('does nothing when there is no avatar', async () => {
      const { service, prisma, storage } = setup();
      await service.deleteAvatar(7);
      expect(prisma.demoPortalUser.update).not.toHaveBeenCalled();
      expect(storage.delete).not.toHaveBeenCalled();
    });
  });
});
