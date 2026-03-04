import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Flight, FlightDocument } from '../schemas/flight.schema';
import { Fare, FareDocument } from '../schemas/fare.schema';
import { SearchFlightsDto } from './dto/search-flights.dto';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectModel(Flight.name) private flightModel: Model<FlightDocument>,
    @InjectModel(Fare.name) private fareModel: Model<FareDocument>,
  ) {}

  async search(dto: SearchFlightsDto) {
    const journeyResults = await Promise.all(
      dto.journeys.map((j) => this.searchJourney(j.origin, j.destination, j.departureDate)),
    );

    if (dto.returnDate && dto.journeys.length > 0) {
      const firstJourney = dto.journeys[0];
      const returnJourney = await this.searchJourney(
        firstJourney.destination,
        firstJourney.origin,
        dto.returnDate,
      );
      journeyResults.push(returnJourney);
    }

    const allFlights = journeyResults.flat();
    if (allFlights.length === 0) {
      return { journeys: [], error: 'No flights available for the selected route and date.' };
    }

    return { journeys: allFlights };
  }

  private async searchJourney(origin: string, destination: string, departureDate: string) {
    const flights = await this.flightModel.find({
      origin: origin.toUpperCase(),
      destination: destination.toUpperCase(),
      departureDate,
      status: 'Active',
    });

    const journeys = await Promise.all(
      flights.map(async (flight) => {
        const fares = await this.fareModel.find({ flightId: flight._id });
        const journeyKey = `${flight.flightNumber}|${departureDate.replace(/-/g, '')}|${flight.origin}-${flight.destination}`;

        return {
          journeyKey,
          flightNumber: flight.flightNumber,
          origin: flight.origin,
          destination: flight.destination,
          departureDate: flight.departureDate,
          departureTime: flight.departureTime,
          arrivalTime: flight.arrivalTime,
          durationMinutes: flight.durationMinutes,
          seatInventory: flight.seatInventory,
          segments: [
            {
              segmentKey: `${flight.flightNumber}|${flight.origin}-${flight.destination}`,
              flightNumber: flight.flightNumber,
              origin: flight.origin,
              destination: flight.destination,
              departureTime: flight.departureTime,
              arrivalTime: flight.arrivalTime,
              durationMinutes: flight.durationMinutes,
            },
          ],
          fares: fares.map((fare) => ({
            fareKey: fare.fareKey,
            fareClass: fare.fareClass,
            price: fare.price,
            currency: fare.currency,
            conditions: fare.conditions,
          })),
        };
      }),
    );

    return journeys;
  }
}
