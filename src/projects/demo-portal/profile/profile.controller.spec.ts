import { ExecutionContext, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { Request } from 'express';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AVATAR_MAX_BYTES } from './avatar-image';

describe('ProfileController (HTTP)', () => {
  let app: INestApplication<App>;
  const service = {
    getProfile: jest.fn().mockResolvedValue({ id: 7 }),
    updateProfile: jest.fn().mockResolvedValue({ id: 7 }),
    uploadAvatar: jest.fn().mockResolvedValue({ id: 7 }),
    deleteAvatar: jest.fn().mockResolvedValue({ id: 7 }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [{ provide: ProfileService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (ctx: ExecutionContext) => {
          ctx.switchToHttp().getRequest<Request>().user = { sub: 7 };
          return true;
        },
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });
  beforeEach(() => jest.clearAllMocks());

  const server = () => app.getHttpServer();

  it('passes the uploaded bytes to the service', async () => {
    await request(server())
      .post('/demo-portal/profile/avatar')
      .attach('avatar', Buffer.from('fake-png'), {
        filename: 'me.png',
        contentType: 'image/png',
      })
      .expect(201);
    expect(service.uploadAvatar).toHaveBeenCalledWith(
      7,
      Buffer.from('fake-png'),
    );
  });

  it('rejects files over the size limit with 413', async () => {
    await request(server())
      .post('/demo-portal/profile/avatar')
      .attach('avatar', Buffer.alloc(AVATAR_MAX_BYTES + 1), {
        filename: 'big.png',
        contentType: 'image/png',
      })
      .expect(413);
    expect(service.uploadAvatar).not.toHaveBeenCalled();
  });

  it('rejects other content types with 400', async () => {
    const res: { body: { message: unknown } } = await request(server())
      .post('/demo-portal/profile/avatar')
      .attach('avatar', Buffer.from('%PDF'), {
        filename: 'cv.pdf',
        contentType: 'application/pdf',
      })
      .expect(400);
    expect(res.body.message).toBe('Only JPEG, PNG and WebP images are allowed');
  });

  it('rejects a request without a file with 400', async () => {
    await request(server()).post('/demo-portal/profile/avatar').expect(400);
  });

  it('validates the profile update body', async () => {
    const res: { body: { message: unknown } } = await request(server())
      .patch('/demo-portal/profile')
      .send({ displayName: 'x'.repeat(51), password: 'hack' })
      .expect(400);
    expect(res.body.message).toEqual(
      expect.arrayContaining([
        'property password should not exist',
        'displayName must be shorter than or equal to 50 characters',
      ]),
    );
    expect(service.updateProfile).not.toHaveBeenCalled();
  });

  it('trims values before passing them on', async () => {
    await request(server())
      .patch('/demo-portal/profile')
      .send({ jobTitle: '  Tank commander  ' })
      .expect(200);
    expect(service.updateProfile).toHaveBeenCalledWith(7, {
      jobTitle: 'Tank commander',
    });
  });
});
