import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BandsController } from './bands.controller';
import { BandsService } from './bands.service';
import { Band, BandSchema } from './schemas/band.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Band.name, schema: BandSchema }]),
  ],
  controllers: [BandsController],
  providers: [BandsService],
})
export class BandsModule {}
