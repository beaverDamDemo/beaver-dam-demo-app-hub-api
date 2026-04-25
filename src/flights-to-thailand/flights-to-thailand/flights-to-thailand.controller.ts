import { Controller, Get } from '@nestjs/common';
import { FlightsToThailandService } from './flights-to-thailand.service';

@Controller('api')
export class FlightsToThailandController {
  constructor(private service: FlightsToThailandService) {}

  @Get('flights-to-thailand')
  async getFlightsToThailand() {
    return this.service.getFlightsToThailand();
  }
}
