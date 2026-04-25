import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.demoPortalUser.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.demoPortalUser.create({
      data: {
        email: dto.email,
        password: hashed,
      },
    });

    // Create JWT payload
    const payload = { sub: user.id, email: user.email };

    // Sign token
    const token = await this.jwt.signAsync(payload);

    // Return same structure as login
    return {
      access_token: token,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.demoPortalUser.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new BadRequestException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.password);

    if (!valid) {
      throw new BadRequestException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email };

    try {
      const token = await this.jwt.signAsync(payload);
      return {
        access_token: token,
      };
    } catch (error: any) {
      console.error('JWT generation error:', error?.message || error);
      throw new BadRequestException('Could not generate token');
    }
  }
}
