import { BandByPersonItemDto } from './band-by-person-item.dto';

export class CreateBandByPersonDto {
  bands: BandByPersonItemDto[];
  person: string;
}
