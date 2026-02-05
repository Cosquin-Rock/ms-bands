import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { CreateBandByPersonDto } from './dto/create-band-by-person.dto';
import { BandByPersonService } from './band-by-person.service';

@Controller('api')
export class BandByPersonController {
  constructor(private readonly bandByPersonService: BandByPersonService) {}

  @Post('bandByPerson')
  create(@Req() request: Request, @Body() createBandByPersonDto: CreateBandByPersonDto) {
    const clientIp = this.bandByPersonService.getClientIp(request);
    createBandByPersonDto.person = clientIp;
    return this.bandByPersonService.create(createBandByPersonDto);
  }

  /**
   * Obtiene los documentos guardados por person (clave primaria).
   * Si no se envía query person, se usa la IP del cliente que hace la petición.
   */
  @Get('bandByPerson')
  findByPerson(@Req() request: Request, @Query('person') person?: string) {
    const personKey = person?.trim() || this.bandByPersonService.getClientIp(request);
    return this.bandByPersonService.findByPerson(personKey);
  }
}
