import { IsString, IsOptional, IsObject, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class JourneySearch {
  @IsString()
  origin: string;

  @IsString()
  destination: string;

  @IsString()
  departureDate: string;
}

export class PaxCounts {
  @IsOptional()
  ADT?: number;

  @IsOptional()
  CHD?: number;

  @IsOptional()
  INF?: number;
}

export class SearchFlightsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JourneySearch)
  journeys: JourneySearch[];

  @IsOptional()
  @IsString()
  returnDate?: string;

  @IsOptional()
  @IsObject()
  paxCounts?: PaxCounts;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsString()
  channel?: string;
}
