import { Controller, Get, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('services')
  getServices(@Query('segmentKey') segmentKey?: string) {
    return this.catalogService.getServices(segmentKey);
  }
}
