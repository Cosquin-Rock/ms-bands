import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BandByPersonModule } from './band-by-person/band-by-person.module';
import { BandsModule } from './bands/bands.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bandsDatabase',
    ),
    BandsModule,
    BandByPersonModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
