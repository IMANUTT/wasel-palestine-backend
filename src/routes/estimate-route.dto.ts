import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class EstimateRouteDto {
  @IsNumber()
  fromLat!: number;

  @IsNumber()
  fromLong!: number;

  @IsNumber()
  toLat!: number;

  @IsNumber()
  toLong!: number;

  @IsOptional()
  @IsBoolean()
  avoidCheckpoints?: boolean;

  @IsOptional()
  @IsNumber()
  averageSpeedKmh?: number;

  @IsOptional()
  @IsNumber()
  avoidAreaCenterLat?: number;

  @IsOptional()
  @IsNumber()
  avoidAreaCenterLong?: number;

  @IsOptional()
  @IsNumber()
  avoidAreaRadiusKm?: number;
}
