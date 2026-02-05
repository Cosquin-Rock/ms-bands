import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Request } from 'express';
import { CreateBandByPersonDto } from './dto/create-band-by-person.dto';
import {
  BandByPerson,
  BandByPersonDocument,
  BandItemEmbedded,
} from './schemas/band-by-person.schema';

@Injectable()
export class BandByPersonService {
  private readonly logger = new Logger(BandByPersonService.name);

  constructor(
    @InjectModel(BandByPerson.name)
    private bandByPersonModel: Model<BandByPersonDocument>,
  ) {}

  /**
   * Normaliza la IP para evitar valores poco útiles como ::1.
   * Por ahora, mapeamos ::1 (loopback IPv6) a 127.0.0.1 (loopback IPv4).
   */
  private normalizeIp(ip: string | undefined | null): string {
    if (!ip) return '';
    const trimmed = ip.trim();
    if (trimmed === '::1') {
      return '127.0.0.1';
    }
    return trimmed;
  }

  /**
   * Obtiene la IP del cliente que realiza la petición.
   * Reutilizable desde cualquier controlador que reciba el Request.
   * Prioriza x-forwarded-for (proxies/load balancers), x-real-ip, req.ip y remoteAddress.
   */
  getClientIp(request: Request): string {
    this.logger.debug('getClientIp: extrayendo IP del request');
    const forwarded = request.headers['x-forwarded-for'];
    if (forwarded) {
      const first =
        typeof forwarded === 'string' ? forwarded.split(',')[0] : forwarded[0];
      if (first) {
        const ip = this.normalizeIp(first);
        this.logger.debug(`getClientIp: IP obtenida (x-forwarded-for) -> ${ip}`);
        return ip;
      }
    }
    const realIp = request.headers['x-real-ip'];
    if (realIp) {
      const raw = typeof realIp === 'string' ? realIp : realIp[0] ?? '';
      const ip = this.normalizeIp(raw);
      this.logger.debug(`getClientIp: IP obtenida (x-real-ip) -> ${ip}`);
      return ip;
    }
    if (request.ip) {
      const ip = this.normalizeIp(request.ip);
      this.logger.debug(`getClientIp: IP obtenida (request.ip) -> ${ip}`);
      return ip;
    }
    const ip = this.normalizeIp(request.socket?.remoteAddress ?? '');
    this.logger.debug(`getClientIp: IP obtenida (socket.remoteAddress) -> ${ip || '(vacío)'}`);
    return ip;
  }

  async create(createBandByPersonDto: CreateBandByPersonDto) {
    const person = createBandByPersonDto.person ?? '';
    this.logger.log(`create: guardando/actualizando bandByPerson para person/IP -> ${person || '(vacío)'}`);
    this.logger.log(`create: cantidad de bands a guardar -> ${createBandByPersonDto.bands?.length ?? 0}`);
    
    const bands: BandItemEmbedded[] = createBandByPersonDto.bands.map(
      (b) =>
        ({
          id: b.id,
          title: b.title,
          description: b.description ?? '',
          startDate: new Date(b.startDate),
          endDate: new Date(b.endDate),
          color: b.color,
          allDay: b.allDay,
          location: b.location,
          attendees: b.attendees ?? [],
          status: b.status ?? 'confirmed',
          createdAt: new Date(b.createdAt),
          updatedAt: new Date(b.updatedAt),
          selected: b.selected ?? false,
        }) as BandItemEmbedded,
    );

    // Buscar si ya existe un documento con este person
    const existingDoc = await this.bandByPersonModel.findOne({ person }).exec();
    
    if (existingDoc) {
      // Si existe, actualizar (patch) el documento existente
      this.logger.log(`create: documento existente encontrado para person=${person}, actualizando...`);
      existingDoc.bands = bands;
      const saved = await existingDoc.save();
      const docId = (saved._id as { toString(): string })?.toString?.();
      this.logger.log(`create: documento actualizado en MongoDB con _id -> ${docId}`);
      return {
        success: true,
        data: this.formatDocument(saved.toObject()),
      };
    } else {
      // Si no existe, crear uno nuevo
      this.logger.log(`create: no existe documento para person=${person}, creando nuevo...`);
      const doc = new this.bandByPersonModel({
        bands,
        person: createBandByPersonDto.person ?? '',
      });

      const saved = await doc.save();
      const docId = (saved._id as { toString(): string })?.toString?.();
      this.logger.log(`create: documento creado en MongoDB con _id -> ${docId}`);
      return {
        success: true,
        data: this.formatDocument(saved.toObject()),
      };
    }
  }

  /**
   * Obtiene todos los documentos guardados para un person (clave primaria de consulta).
   * Ordenados por el más reciente primero.
   */
  async findByPerson(person: string) {
    this.logger.log(`findByPerson: buscando documentos para person -> ${person || '(vacío)'}`);
    const docs = await this.bandByPersonModel
      .find({ person })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    this.logger.log(`findByPerson: se encontraron ${docs.length} documento(s) para person=${person}`);
    return {
      success: true,
      data: docs.map((plain) => this.formatDocument(plain)),
    };
  }

  private formatDocument(plain: Record<string, unknown> & { bands?: Array<BandItemEmbedded & { startDate?: Date; endDate?: Date; createdAt?: Date; updatedAt?: Date }> }) {
    return {
      _id: (plain._id as { toString(): string })?.toString?.(),
      person: plain.person,
      bands: plain.bands?.map((b) => ({
        id: b.id,
        title: b.title,
        description: b.description,
        startDate: b.startDate instanceof Date ? b.startDate.toISOString() : b.startDate,
        endDate: b.endDate instanceof Date ? b.endDate.toISOString() : b.endDate,
        color: b.color,
        allDay: b.allDay,
        location: b.location,
        attendees: b.attendees,
        status: b.status,
        createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
        updatedAt: b.updatedAt instanceof Date ? b.updatedAt.toISOString() : b.updatedAt,
        selected: b.selected,
      })) ?? [],
    };
  }
}
