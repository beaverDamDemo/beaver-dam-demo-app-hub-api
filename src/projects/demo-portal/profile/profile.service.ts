import {
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../../prisma/prisma.service';
import { AvatarStorageService } from './avatar-storage.service';
import { AVATAR_CONTENT_TYPE, processAvatar } from './avatar-image';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileResponse } from './profile.types';

const PROFILE_FIELDS = ['displayName', 'jobTitle', 'location', 'bio'] as const;

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(
    private prisma: PrismaService,
    private storage: AvatarStorageService,
  ) {}

  async getProfile(userId: number): Promise<ProfileResponse> {
    const [user, todos, completedTodos] = await Promise.all([
      this.prisma.demoPortalUser.findUnique({
        where: { id: userId },
        // never select the password hash
        select: {
          id: true,
          email: true,
          displayName: true,
          jobTitle: true,
          location: true,
          bio: true,
          avatarKey: true,
          createdAt: true,
        },
      }),
      this.prisma.demoPortalTodo.count({ where: { userId } }),
      this.prisma.demoPortalTodo.count({ where: { userId, completed: true } }),
    ]);

    if (!user) throw new NotFoundException('User not found');

    const { avatarKey, createdAt, ...fields } = user;
    return {
      ...fields,
      avatarUrl: avatarKey ? await this.storage.getUrl(avatarKey) : null,
      memberSince: createdAt,
      stats: { todos, completedTodos },
    };
  }

  async updateProfile(
    userId: number,
    dto: UpdateProfileDto,
  ): Promise<ProfileResponse> {
    const data: Partial<
      Record<(typeof PROFILE_FIELDS)[number], string | null>
    > = {};
    for (const field of PROFILE_FIELDS) {
      const value = dto[field];
      if (value !== undefined) data[field] = value === '' ? null : value;
    }

    await this.prisma.demoPortalUser.update({ where: { id: userId }, data });
    return this.getProfile(userId);
  }

  async uploadAvatar(userId: number, file: Buffer): Promise<ProfileResponse> {
    if (!this.storage.isConfigured()) {
      throw new ServiceUnavailableException('Avatar uploads are not enabled');
    }

    const image = await processAvatar(file);
    const previous = await this.findAvatarKey(userId);

    // A new key per upload: no stale caches, and the old object can go after
    const key = `demo-portal/avatars/${userId}/${randomUUID()}.webp`;
    await this.storage.put(key, image, AVATAR_CONTENT_TYPE);

    try {
      await this.prisma.demoPortalUser.update({
        where: { id: userId },
        data: { avatarKey: key },
      });
    } catch (err) {
      await this.deleteObject(key);
      throw err;
    }

    if (previous) await this.deleteObject(previous);
    return this.getProfile(userId);
  }

  async deleteAvatar(userId: number): Promise<ProfileResponse> {
    const previous = await this.findAvatarKey(userId);
    if (previous) {
      await this.prisma.demoPortalUser.update({
        where: { id: userId },
        data: { avatarKey: null },
      });
      await this.deleteObject(previous);
    }
    return this.getProfile(userId);
  }

  private async findAvatarKey(userId: number): Promise<string | null> {
    const user = await this.prisma.demoPortalUser.findUnique({
      where: { id: userId },
      select: { avatarKey: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user.avatarKey;
  }

  /** Best effort: an orphaned object is not worth failing the request. */
  private async deleteObject(key: string): Promise<void> {
    if (!this.storage.isConfigured()) return;
    try {
      await this.storage.delete(key);
    } catch (err) {
      this.logger.warn(`Could not delete avatar ${key}: ${String(err)}`);
    }
  }
}
