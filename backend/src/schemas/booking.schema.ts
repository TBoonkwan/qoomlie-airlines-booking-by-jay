import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookingDocument = Booking & Document;

export class SelectedJourney {
  journeyKey: string;
  fareKey: string;
  fareClass: string;
  price: number;
  currency: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  durationMinutes: number;
}

export class TravelDocument {
  typeCode: string;
  number: string;
  expiryDate: string;
  issuingCountryCode: string;
  nationality?: string;
}

export class ContactInfo {
  email: string;
  phone: string;
}

export class PassengerRecord {
  passengerKey: string;
  passengerTypeCode: string;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  travelDocuments: TravelDocument[];
  contact: ContactInfo;
}

export class ServiceRecord {
  serviceCode: string;
  segmentKey: string;
  passengerKey: string;
  description?: string;
  price?: number;
}

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true, unique: true })
  bookingKey: string;

  @Prop({ unique: true, sparse: true })
  pnr: string;

  @Prop({ default: 'Pending', enum: ['Pending', 'Confirmed', 'Cancelled'] })
  status: string;

  @Prop({ type: [Object], default: [] })
  selectedJourneys: SelectedJourney[];

  @Prop({ type: [Object], default: [] })
  passengers: PassengerRecord[];

  @Prop({ type: [Object], default: [] })
  services: ServiceRecord[];

  @Prop({ default: 0 })
  totalAmount: number;

  @Prop({ default: 'THB' })
  currency: string;

  @Prop({ default: 'Pending', enum: ['Pending', 'Paid', 'Failed'] })
  paymentStatus: string;

  @Prop()
  paymentMethod?: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
