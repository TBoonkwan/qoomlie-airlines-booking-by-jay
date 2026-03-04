import { Body, Controller, Post } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { SearchFlightsDto } from './dto/search-flights.dto';

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post('search')
  async search(@Body() dto: SearchFlightsDto) {
    return this.availabilityService.search(dto);
  }
}
