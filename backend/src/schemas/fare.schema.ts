import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FareDocument = Fare & Document;

@Schema({ timestamps: true })
export class Fare {
  @Prop({ type: Types.ObjectId, ref: 'Flight', required: true })
  flightId: Types.ObjectId;

  @Prop({ required: true })
  fareKey: string;

  @Prop({ required: true, enum: ['Economy', 'Business'] })
  fareClass: string;

  @Prop({ required: true })
  price: number;

  @Prop({ default: 'THB' })
  currency: string;

  @Prop({ type: [String], default: [] })
  conditions: string[];
}

export const FareSchema = SchemaFactory.createForClass(Fare);
