import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BandByPersonController } from './band-by-person.controller';
import { BandByPersonService } from './band-by-person.service';
import {
  BandByPerson,
  BandByPersonSchema,
} from './schemas/band-by-person.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BandByPerson.name, schema: BandByPersonSchema },
    ]),
  ],
  controllers: [BandByPersonController],
  providers: [BandByPersonService],
})
export class BandByPersonModule {}
