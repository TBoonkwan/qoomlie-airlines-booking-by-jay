import { IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class ServiceItemDto {
  @IsString()
  serviceCode: string;

  @IsString()
  segmentKey: string;

  @IsString()
  passengerKey: string;
}

export class ServicesDto {
  @IsString()
  bookingKey: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceItemDto)
  services: ServiceItemDto[];
}
