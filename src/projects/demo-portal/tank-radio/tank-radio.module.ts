import { Module } from '@nestjs/common';
import { TankRadioGateway } from './tank-radio.gateway';
import { TankRadioService } from './tank-radio.service';

@Module({
  providers: [TankRadioGateway, TankRadioService],
})
export class TankRadioModule {}
