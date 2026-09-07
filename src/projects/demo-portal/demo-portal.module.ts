import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DemoPortalTodosModule } from './todo/demo-portal-todos/demo-portal-todos.module';
import { HttpModule } from '@nestjs/axios';
import { DemoPortalController } from './demo-portal.controller';

@Module({
  imports: [AuthModule, DemoPortalTodosModule, HttpModule],
  controllers: [DemoPortalController],
})
export class DemoPortalModule {}
