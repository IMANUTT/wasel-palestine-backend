import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import axios from 'axios';

interface OpenWeatherResponse {
  name: string;
  weather?: Array<{
    main?: string;
    description?: string;
  }>;
  main?: {
    temp?: number;
    feels_like?: number;
    humidity?: number;
  };
  wind?: {
    speed?: number;
  };
}

@Injectable()
export class WeatherService {
  async getCurrentWeather(lat: number, lon: number) {
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
      throw new InternalServerErrorException(
        'WEATHER_API_KEY is missing in .env',
      );
    }

    try {
      const response = await axios.get<OpenWeatherResponse>(
        'https://api.openweathermap.org/data/2.5/weather',
        {
          params: {
            lat,
            lon,
            appid: apiKey,
            units: 'metric',
          },
          timeout: 10000,
        },
      );

      const data = response.data;

      return {
        source: 'OpenWeather',
        location: data.name,
        weather: data.weather?.[0]?.main ?? null,
        description: data.weather?.[0]?.description ?? null,
        temperatureC: data.main?.temp ?? null,
        feelsLikeC: data.main?.feels_like ?? null,
        humidity: data.main?.humidity ?? null,
        windSpeed: data.wind?.speed ?? null,
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const responseData: unknown = error.response?.data;
        const message = hasStringMessage(responseData)
          ? responseData.message
          : 'Failed to fetch weather';

        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException('Weather service error');
    }
  }
}

function hasStringMessage(value: unknown): value is { message: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string'
  );
}
