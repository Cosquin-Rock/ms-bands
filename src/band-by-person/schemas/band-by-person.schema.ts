import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BandByPersonDocument = BandByPerson & Document;

@Schema({ _id: false })
export class BandItemEmbedded {
  @Prop({ required: true })
  id: number;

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

  @Prop({ required: true })
  createdAt: Date;

  @Prop({ required: true })
  updatedAt: Date;

  @Prop({ default: false })
  selected: boolean;
}

const BandItemEmbeddedSchema = SchemaFactory.createForClass(BandItemEmbedded);

@Schema({ timestamps: true, collection: 'bandByPerson' })
export class BandByPerson {
  @Prop({ type: [BandItemEmbeddedSchema], default: [] })
  bands: BandItemEmbedded[];

  @Prop({ required: true, default: '' })
  person: string;
}

export const BandByPersonSchema = SchemaFactory.createForClass(BandByPerson);
