import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DemoPortalTodosModule } from './todo/demo-portal-todos/demo-portal-todos.module';
import { HttpModule } from '@nestjs/axios';
import { DemoPortalController } from './demo-portal.controller';
import { TankRadioModule } from './tank-radio/tank-radio.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [AuthModule, DemoPortalTodosModule, HttpModule, TankRadioModule, ProfileModule],
  controllers: [DemoPortalController],
})
export class DemoPortalModule {}
