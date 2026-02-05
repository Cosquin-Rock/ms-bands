import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BandDocument = Band & Document;

@Schema({ timestamps: true, collection: 'generalBands' })
export class Band {
  @Prop({ required: true })
  title: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ required: true })
  color: string;

  @Prop({ default: false })
  allDay: boolean;

  @Prop({ required: true })
  location: string;

  @Prop({ type: [String], default: [] })
  attendees: string[];

  @Prop({ default: 'confirmed' })
  status: string;

  /** Añadidos automáticamente por Mongoose con timestamps: true */
  createdAt?: Date;
  updatedAt?: Date;
}

export const BandSchema = SchemaFactory.createForClass(Band);
