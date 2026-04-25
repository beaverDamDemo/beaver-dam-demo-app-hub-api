import { Module } from '@nestjs/common';
import { DemoPortalTodosController } from './demo-portal-todos.controller';
import { DemoPortalTodosService } from './demo-portal-todos.service';
import { PrismaService } from '../../../../prisma/prisma.service';

@Module({
  controllers: [DemoPortalTodosController],
  providers: [DemoPortalTodosService, PrismaService],
})
export class DemoPortalTodosModule {}
