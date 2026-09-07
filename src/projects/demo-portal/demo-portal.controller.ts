import { Controller, Get } from '@nestjs/common';

@Controller('demo-portal')
export class DemoPortalController {
  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}