import { IsString, IsArray, ValidateNested, IsOptional, IsEmail } from 'class-validator';
import { Type } from 'class-transformer';

class TravelDocDto {
  @IsString()
  typeCode: string;

  @IsString()
  number: string;

  @IsString()
  expiryDate: string;

  @IsString()
  issuingCountryCode: string;

  @IsOptional()
  @IsString()
  nationality?: string;
}

class ContactDto {
  @IsEmail()
  email: string;

  @IsString()
  phone: string;
}

class PassengerDto {
  @IsString()
  passengerTypeCode: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  gender: string;

  @IsString()
  dob: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TravelDocDto)
  travelDocuments?: TravelDocDto[];

  @ValidateNested()
  @Type(() => ContactDto)
  contact: ContactDto;
}

export class PassengersDto {
  @IsString()
  bookingKey: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PassengerDto)
  passengers: PassengerDto[];
}
