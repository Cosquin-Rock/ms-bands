import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GetBandsResponse, Band as BandInterface } from './interfaces/band.interface';
import { Band, BandDocument } from './schemas/band.schema';

@Injectable()
export class BandsService {
  private readonly logger = new Logger(BandsService.name);

  constructor(
    @InjectModel(Band.name) private bandModel: Model<BandDocument>,
  ) {}

  async getBands(): Promise<GetBandsResponse> {
    this.logger.log(
      'getBands: consultando en MongoDB (colección generalBands) filtrando por clientId=1',
    );

    // La colección generalBands almacena documentos con la forma:
    // { _id, clientId, success, data: [ { ...band } ] }
    const docs = (await this.bandModel
      .find({ clientId: 1 })
      .lean()
      .exec()) as unknown as Array<{
        _id: unknown;
        clientId: number;
        success?: boolean;
        data?: BandInterface[];
      }>;

    this.logger.log(
      `getBands: se encontraron ${docs.length} documento(s) en generalBands con clientId=1`,
    );

    // Aplanar todos los arrays data de los documentos encontrados
    const allBandsFromDocs: BandInterface[] = docs.flatMap((doc) =>
      Array.isArray(doc.data) ? doc.data : [],
    );

    // Asegurar que los campos de fecha sean string ISO (por si vinieran en otro formato)
    const formattedBands: BandInterface[] = allBandsFromDocs.map((band, index) => ({
      // Si ya viene un id, lo respetamos; si no, generamos uno a partir del índice
      id: band.id ?? index + 1,
      _id: band._id,
      title: band.title,
      description: band.description ?? '',
      startDate: new Date(band.startDate).toISOString(),
      endDate: new Date(band.endDate).toISOString(),
      color: band.color,
      allDay: band.allDay,
      location: band.location,
      attendees: band.attendees ?? [],
      status: band.status ?? 'confirmed',
      createdAt: band.createdAt ?? new Date().toISOString(),
      updatedAt: band.updatedAt ?? new Date().toISOString(),
    }));

    this.logger.log('getBands: respuesta formateada correctamente');
    return {
      success: true,
      data: formattedBands,
    };
  }
}
