import { Controller, Get } from '@nestjs/common';
import {
  FlightsToThailandService,
  FlightWithMetadata,
} from './flights-to-thailand.service';

@Controller('demo-portal')
export class FlightsToThailandController {
  constructor(private service: FlightsToThailandService) {}

  @Get('flights-to-thailand')
  getFlightsToThailand(): FlightWithMetadata[] {
    return this.service.getFlightsToThailand();
  }
}
