import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DemoPortalTodosModule } from './todo/demo-portal-todos/demo-portal-todos.module';

@Module({
  imports: [AuthModule, DemoPortalTodosModule],
})
export class DemoPortalModule {}
