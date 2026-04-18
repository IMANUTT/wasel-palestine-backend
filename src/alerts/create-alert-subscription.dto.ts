import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ReportCategory } from '../Reports/reports.entity';

export class CreateAlertSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  areaName!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  centerLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  centerLong?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  radiusKm?: number;

  @IsOptional()
  @IsEnum(ReportCategory)
  categoryPreference?: ReportCategory;
}
