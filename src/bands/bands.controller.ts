import { Controller, Get } from '@nestjs/common';
import { BandsService } from './bands.service';
import { GetBandsResponse } from './interfaces/band.interface';

@Controller('api')
export class BandsController {
  constructor(private readonly bandsService: BandsService) {}

  @Get('getBands')
  async getBands(): Promise<GetBandsResponse> {
    return this.bandsService.getBands();
  }
}
