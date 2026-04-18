import { Controller, Get, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { QueryWeatherDto } from './query-weather.dto';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  getCurrentWeather(@Query() query: QueryWeatherDto) {
    return this.weatherService.getCurrentWeather(query.lat, query.lon);
  }
}
