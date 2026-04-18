import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ReportsModule } from './Reports/reports.module';
import { IncidentsModule } from './incidents/incidents.module';
import { CheckpointsModule } from './checkpoints/checkpoints.module';
import { RoutesModule } from './routes/routes.module';
import { AlertsModule } from './alerts/alerts.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('DB_HOST');
        const port = configService.get<string>('DB_PORT');
        const username = configService.get<string>('DB_USER');
        const password = configService.get<string>('DB_PASSWORD');
        const database = configService.get<string>('DB_NAME');

        const missing = [
          ['DB_HOST', host],
          ['DB_PORT', port],
          ['DB_USER', username],
          ['DB_PASSWORD', password],
          ['DB_NAME', database],
        ]
          .filter(([, value]) => !value)
          .map(([key]) => key);

        if (missing.length > 0) {
          throw new Error(
            `Missing required database environment variables: ${missing.join(', ')}`,
          );
        }

        return {
          type: 'postgres' as const,
          host,
          port: Number(port),
          username,
          password,
          database,
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),

    AuthModule,
    UsersModule,
    ReportsModule,
    IncidentsModule,
    CheckpointsModule,
    RoutesModule,
    AlertsModule,
    WeatherModule,
  ],
})
export class AppModule {}
