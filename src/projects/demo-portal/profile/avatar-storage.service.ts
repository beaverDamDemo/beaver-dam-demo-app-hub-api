import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

/** How long a signed avatar URL stays valid. */
export const AVATAR_URL_TTL_SECONDS = 60 * 60;

/**
 * Stores avatars in a private S3 bucket. Reads go through short-lived signed
 * URLs, so the bucket never needs public access.
 *
 * Credentials come from the AWS SDK's default chain (AWS_ACCESS_KEY_ID and
 * AWS_SECRET_ACCESS_KEY in the environment). Without AWS_REGION and
 * AWS_S3_BUCKET the service reports itself unconfigured and uploads return 503.
 */
@Injectable()
export class AvatarStorageService {
  private readonly logger = new Logger(AvatarStorageService.name);
  private readonly bucket?: string;
  private readonly client?: S3Client;

  constructor(config: ConfigService) {
    const region = config.get<string>('AWS_REGION');
    this.bucket = config.get<string>('AWS_S3_BUCKET');
    if (region && this.bucket) {
      this.client = new S3Client({ region });
    } else {
      this.logger.warn(
        'AWS_REGION or AWS_S3_BUCKET not set: avatar uploads are disabled',
      );
    }
  }

  isConfigured(): boolean {
    return !!this.client;
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.requireClient().send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        // Keys are unique per upload, so the object never changes
        CacheControl: 'private, max-age=31536000, immutable',
      }),
    );
  }

  async delete(key: string): Promise<void> {
    await this.requireClient().send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  /** A signed GET URL, or null when storage is not configured. */
  async getUrl(key: string): Promise<string | null> {
    if (!this.client) return null;
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: AVATAR_URL_TTL_SECONDS },
    );
  }

  private requireClient(): S3Client {
    if (!this.client) throw new Error('Avatar storage is not configured');
    return this.client;
  }
}
