import { IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class SelectedJourneyDto {
  @IsString()
  journeyKey: string;

  @IsString()
  fareKey: string;
}

export class JourneySelectionDto {
  @IsString()
  @IsOptional()
  bookingKey?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedJourneyDto)
  selectedJourneys: SelectedJourneyDto[];
}
