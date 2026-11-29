import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './projects/demo-portal/auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import * as dotenv from 'dotenv';
import { DemoPortalModule } from './projects/demo-portal/demo-portal.module';
import { HttpModule } from '@nestjs/axios';
import { FlightsToThailandModule } from './projects/demo-portal/flights-to-thailand/flights-to-thailand.module';

dotenv.config({
  path: process.env.NODE_ENV === 'remote' ? '.env.remote' : '.env.local',
});

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DemoPortalModule,
    FlightsToThailandModule,
    HttpModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
