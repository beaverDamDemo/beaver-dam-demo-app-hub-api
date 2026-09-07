import { Controller, Get } from '@nestjs/common';
import { statSync } from 'fs';

const buildTimeFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'UTC',
});

@Controller('demo-portal')
export class DemoPortalController {
  @Get('health')
  getHealth(): { status: string; buildTime: string | null } {
    // approximate build time via the compiled entry file's last-modified timestamp
    let buildTime: string | null = null;
    try {
      buildTime = `${buildTimeFormatter.format(statSync(require.main!.filename).mtime)} UTC`;
    } catch {
      buildTime = null;
    }
    return { status: 'ok', buildTime };
  }
}