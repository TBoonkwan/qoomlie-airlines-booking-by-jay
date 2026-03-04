import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Booking, BookingDocument } from '../schemas/booking.schema';
import { Flight, FlightDocument } from '../schemas/flight.schema';
import { Fare, FareDocument } from '../schemas/fare.schema';
import { JourneySelectionDto } from './dto/journey-selection.dto';
import { PassengersDto } from './dto/passengers.dto';
import { ServicesDto } from './dto/services.dto';
import { PaymentDto } from './dto/payment.dto';
import { generatePnr } from '../common/pnr.util';
import { NotificationService } from '../notification/notification.service';

const ANCILLARY_PRICES: Record<string, number> = {
  BG15: 500,
  BG20: 800,
  BG30: 1200,
  MEAL_STD: 250,
  MEAL_VEG: 250,
  SEAT_EXTRA: 600,
  SEAT_WIN: 300,
  SEAT_AIS: 300,
};

@Injectable()
export class BookingService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Flight.name) private flightModel: Model<FlightDocument>,
    @InjectModel(Fare.name) private fareModel: Model<FareDocument>,
    private readonly notificationService: NotificationService,
  ) {}

  async journeySelection(dto: JourneySelectionDto) {
    const journeyDetails = await Promise.all(
      dto.selectedJourneys.map(async (sj) => {
        // journeyKey format: ZV123|20251010|BKK-SIN
        const parts = sj.journeyKey.split('|');
        const flightNumber = parts[0];
        const routeParts = parts[2]?.split('-') ?? [];
        const origin = routeParts[0];
        const destination = routeParts[1];

        const flight = await this.flightModel.findOne({ flightNumber, origin, destination });
        if (!flight) throw new NotFoundException(`Flight not found: ${flightNumber}`);

        const fare = await this.fareModel.findOne({ flightId: flight._id, fareKey: sj.fareKey });
        if (!fare) throw new NotFoundException(`Fare not found: ${sj.fareKey}`);

        return {
          journeyKey: sj.journeyKey,
          fareKey: sj.fareKey,
          fareClass: fare.fareClass,
          price: fare.price,
          currency: fare.currency,
          origin: flight.origin,
          destination: flight.destination,
          departureDate: flight.departureDate,
          departureTime: flight.departureTime,
          arrivalTime: flight.arrivalTime,
          flightNumber: flight.flightNumber,
          durationMinutes: flight.durationMinutes,
        };
      }),
    );

    const totalAmount = journeyDetails.reduce((sum, j) => sum + j.price, 0);
    const bookingKey = uuidv4();

    const booking = await this.bookingModel.create({
      bookingKey,
      selectedJourneys: journeyDetails,
      totalAmount,
      currency: journeyDetails[0]?.currency ?? 'THB',
      status: 'Pending',
    });

    return { bookingKey: booking.bookingKey, totalAmount, currency: booking.currency };
  }

  async addPassengers(dto: PassengersDto) {
    const booking = await this.findBookingByKey(dto.bookingKey);

    const passengers = dto.passengers.map((p, idx) => ({
      ...p,
      passengerKey: `PAX${String(idx + 1).padStart(3, '0')}`,
    }));

    booking.passengers = passengers as any[];
    await booking.save();

    return { bookingKey: dto.bookingKey, passengerCount: passengers.length };
  }

  async addServices(dto: ServicesDto) {
    const booking = await this.findBookingByKey(dto.bookingKey);

    const enrichedServices = dto.services.map((s) => ({
      ...s,
      price: ANCILLARY_PRICES[s.serviceCode] ?? 0,
    }));

    booking.services = [...(booking.services ?? []), ...enrichedServices] as any[];
    const serviceTotal = enrichedServices.reduce((sum, s) => sum + (s.price ?? 0), 0);
    booking.totalAmount = (booking.totalAmount ?? 0) + serviceTotal;
    await booking.save();

    return { bookingKey: dto.bookingKey, services: booking.services };
  }

  async getSummary(bookingKey: string) {
    const booking = await this.findBookingByKey(bookingKey);

    const farePrices = booking.selectedJourneys?.reduce((sum, j) => sum + (j.price ?? 0), 0) ?? 0;
    const servicePrices = booking.services?.reduce((sum, s: any) => sum + (s.price ?? 0), 0) ?? 0;
    const taxes = Math.round(farePrices * 0.07);

    return {
      bookingKey,
      status: booking.status,
      journeys: booking.selectedJourneys,
      passengers: booking.passengers,
      services: booking.services,
      pricing: {
        baseFare: farePrices,
        taxes,
        ancillaries: servicePrices,
        total: farePrices + taxes + servicePrices,
        currency: booking.currency,
      },
    };
  }

  async processPayment(dto: PaymentDto) {
    const booking = await this.findBookingByKey(dto.bookingKey);

    // Simulate payment failure for test card 0000
    if (dto.paymentMethod.cardNumber.endsWith('0000')) {
      booking.paymentStatus = 'Failed';
      await booking.save();
      throw new BadRequestException({
        error: 'PAYMENT_FAILED',
        message: 'Payment declined. Please check your card details and try again.',
      });
    }

    // Generate unique PNR (retry on collision)
    let pnr: string;
    let attempts = 0;
    do {
      pnr = generatePnr();
      const existing = await this.bookingModel.findOne({ pnr });
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    booking.pnr = pnr!;
    booking.status = 'Confirmed';
    booking.paymentStatus = 'Paid';
    booking.paymentMethod = dto.paymentMethod.type;

    // Fare total + taxes
    const farePrices = booking.selectedJourneys?.reduce((sum, j) => sum + (j.price ?? 0), 0) ?? 0;
    const servicePrices = booking.services?.reduce((sum, s: any) => sum + (s.price ?? 0), 0) ?? 0;
    const taxes = Math.round(farePrices * 0.07);
    booking.totalAmount = farePrices + taxes + servicePrices;

    await booking.save();

    // Decrement seat inventory
    for (const journey of booking.selectedJourneys ?? []) {
      const parts = journey.journeyKey.split('|');
      const flightNumber = parts[0];
      const routeParts = parts[2]?.split('-') ?? [];
      const origin = routeParts[0];
      const destination = routeParts[1];
      const fareClass = journey.fareClass;

      const field = fareClass === 'Business' ? 'seatInventory.business' : 'seatInventory.economy';
      await this.flightModel.findOneAndUpdate(
        { flightNumber, origin, destination },
        { $inc: { [field]: -1 } },
      );
    }

    // Send confirmation email (async, don't block)
    const primaryPassenger = booking.passengers?.[0] as any;
    if (primaryPassenger?.contact?.email) {
      this.notificationService
        .sendBookingConfirmation(
          primaryPassenger.contact.email,
          `${primaryPassenger.firstName} ${primaryPassenger.lastName}`,
          booking.pnr,
          booking.selectedJourneys ?? [],
        )
        .catch((err: Error) => console.error('Email notification failed:', err.message));
    }

    return {
      pnr: booking.pnr,
      bookingStatus: 'Confirmed',
      totalCharged: booking.totalAmount,
      currency: booking.currency,
    };
  }

  async getConfirmation(bookingKey: string) {
    const booking = await this.findBookingByKey(bookingKey);

    if (booking.status !== 'Confirmed') {
      throw new BadRequestException('Booking is not yet confirmed.');
    }

    return {
      pnr: booking.pnr,
      bookingStatus: booking.status,
      passengers: booking.passengers,
      itinerary: booking.selectedJourneys,
      services: booking.services,
      totalAmount: booking.totalAmount,
      currency: booking.currency,
      boardingPassEligibility: true,
    };
  }

  async retrieveByPnr(pnr: string, lastName: string) {
    const booking = await this.bookingModel.findOne({
      pnr: pnr.toUpperCase(),
      status: 'Confirmed',
    });

    if (!booking) throw new NotFoundException('Booking not found.');

    // Verify at least one matching passenger surname
    const match = (booking.passengers as any[]).some(
      (p: any) => p.lastName?.toLowerCase() === lastName.toLowerCase(),
    );

    if (!match) throw new NotFoundException('Passenger surname does not match.');

    return {
      pnr: booking.pnr,
      bookingStatus: booking.status,
      passengers: booking.passengers,
      itinerary: booking.selectedJourneys,
      services: booking.services,
      totalAmount: booking.totalAmount,
      currency: booking.currency,
    };
  }

  private async findBookingByKey(bookingKey: string): Promise<BookingDocument> {
    const booking = await this.bookingModel.findOne({ bookingKey });
    if (!booking) throw new NotFoundException(`Booking session not found: ${bookingKey}`);
    return booking;
  }
}
