import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude } from 'class-validator';

export class QueryWeatherDto {
  @Type(() => Number)
  @IsLatitude()
  lat!: number;

  @Type(() => Number)
  @IsLongitude()
  lon!: number;
}
