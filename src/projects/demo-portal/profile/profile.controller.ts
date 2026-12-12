import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AVATAR_ALLOWED_MIME, AVATAR_MAX_BYTES } from './avatar-image';

@Controller('demo-portal/profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private service: ProfileService) {}

  @Get()
  getProfile(@GetUser('sub') userId: number) {
    return this.service.getProfile(userId);
  }

  @Patch()
  updateProfile(
    @GetUser('sub') userId: number,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    dto: UpdateProfileDto,
  ) {
    return this.service.updateProfile(userId, dto);
  }

  /** multipart/form-data with the image in the `avatar` field */
  @Post('avatar')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
      // over the limit, multer aborts and Nest answers 413
      limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
      // cheap early rejection; the real check is decoding the bytes
      fileFilter: (_req, file, cb) =>
        AVATAR_ALLOWED_MIME.test(file.mimetype)
          ? cb(null, true)
          : cb(
              new BadRequestException(
                'Only JPEG, PNG and WebP images are allowed',
              ),
              false,
            ),
    }),
  )
  uploadAvatar(
    @GetUser('sub') userId: number,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Send the image in the "avatar" field');
    }
    return this.service.uploadAvatar(userId, file.buffer);
  }

  @Delete('avatar')
  deleteAvatar(@GetUser('sub') userId: number) {
    return this.service.deleteAvatar(userId);
  }
}
