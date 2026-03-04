import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { BookingService } from './booking.service';
import { JourneySelectionDto } from './dto/journey-selection.dto';
import { PassengersDto } from './dto/passengers.dto';
import { ServicesDto } from './dto/services.dto';
import { PaymentDto } from './dto/payment.dto';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('journey-selection')
  journeySelection(@Body() dto: JourneySelectionDto) {
    return this.bookingService.journeySelection(dto);
  }

  @Post('passengers')
  addPassengers(@Body() dto: PassengersDto) {
    return this.bookingService.addPassengers(dto);
  }

  @Post('services')
  addServices(@Body() dto: ServicesDto) {
    return this.bookingService.addServices(dto);
  }

  @Get('summary')
  getSummary(@Query('bookingKey') bookingKey: string) {
    return this.bookingService.getSummary(bookingKey);
  }

  @Post('payment')
  processPayment(@Body() dto: PaymentDto) {
    return this.bookingService.processPayment(dto);
  }

  @Get('confirmation')
  getConfirmation(@Query('bookingKey') bookingKey: string) {
    return this.bookingService.getConfirmation(bookingKey);
  }

  @Get('retrieve')
  retrieveByPnr(@Query('pnr') pnr: string, @Query('lastName') lastName: string) {
    return this.bookingService.retrieveByPnr(pnr, lastName);
  }
}
