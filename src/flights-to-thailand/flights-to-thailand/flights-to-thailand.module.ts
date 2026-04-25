import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FlightsToThailandController } from './flights-to-thailand.controller';
import { FlightsToThailandService } from './flights-to-thailand.service';

@Module({
  imports: [HttpModule],
  controllers: [FlightsToThailandController],
  providers: [FlightsToThailandService],
})
export class FlightsToThailandModule {}
