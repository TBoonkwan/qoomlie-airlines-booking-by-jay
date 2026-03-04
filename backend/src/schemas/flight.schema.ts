import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FlightDocument = Flight & Document;

@Schema({ timestamps: true })
export class Flight {
  @Prop({ required: true })
  flightNumber: string;

  @Prop({ required: true })
  origin: string;

  @Prop({ required: true })
  destination: string;

  @Prop({ required: true })
  departureDate: string; // YYYY-MM-DD

  @Prop({ required: true })
  departureTime: string; // HH:mm

  @Prop({ required: true })
  arrivalTime: string; // HH:mm

  @Prop({ required: true })
  durationMinutes: number;

  @Prop({ type: Object, required: true })
  seatInventory: { economy: number; business: number };

  @Prop({ default: 'Active' })
  status: string;
}

export const FlightSchema = SchemaFactory.createForClass(Flight);
