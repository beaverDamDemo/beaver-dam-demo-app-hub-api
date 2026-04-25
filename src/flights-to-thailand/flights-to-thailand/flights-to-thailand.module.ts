import { Module } from '@nestjs/common';
import { FlightsToThailandController } from './flights-to-thailand.controller';
import { FlightsToThailandService } from './flights-to-thailand.service';

@Module({
  controllers: [FlightsToThailandController],
  providers: [FlightsToThailandService],
})
export class FlightsToThailandModule {}
