import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { CreateAlertSubscriptionDto } from './create-alert-subscription.dto';
import { QueryAlertsDto } from './query-alerts.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post('subscriptions')
  createSubscription(
    @Request() req: { user: { userId: number } },
    @Body() dto: CreateAlertSubscriptionDto,
  ) {
    return this.alertsService.createSubscription(req.user.userId, dto);
  }

  @Get('subscriptions')
  getUserSubscriptions(@Request() req: { user: { userId: number } }) {
    return this.alertsService.getUserSubscriptions(req.user.userId);
  }

  @Delete('subscriptions/:id')
  deactivateSubscription(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.alertsService.deactivateSubscription(id, req.user.userId);
  }

  @Get()
  getUserAlerts(
    @Request() req: { user: { userId: number } },
    @Query() query: QueryAlertsDto,
  ) {
    return this.alertsService.getUserAlerts(req.user.userId, query);
  }

  @Get(':id')
  getAlertById(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.alertsService.getAlertById(id, req.user.userId);
  }
}
