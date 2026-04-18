import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertSubscription } from './alert-subscription.entity';
import { Alert } from './alert.entity';
import { CreateAlertSubscriptionDto } from './create-alert-subscription.dto';
import { QueryAlertsDto } from './query-alerts.dto';
import { Incident } from '../incidents/incident.entity';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(AlertSubscription)
    private readonly subscriptionsRepo: Repository<AlertSubscription>,
    @InjectRepository(Alert)
    private readonly alertsRepo: Repository<Alert>,
  ) {}

  async createSubscription(userId: number, dto: CreateAlertSubscriptionDto) {
    this.validateGeoSubscription(dto);

    const subscription = this.subscriptionsRepo.create({
      userId,
      areaName: dto.areaName,
      centerLat: dto.centerLat ?? null,
      centerLong: dto.centerLong ?? null,
      radiusKm: dto.radiusKm ?? null,
      categoryPreference: dto.categoryPreference ?? null,
    });

    return this.subscriptionsRepo.save(subscription);
  }

  async getUserSubscriptions(userId: number) {
    return this.subscriptionsRepo.find({
      where: { userId },
      order: { id: 'DESC' },
    });
  }

  async deactivateSubscription(id: number, userId: number) {
    const subscription = await this.subscriptionsRepo.findOne({
      where: { id, userId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    await this.subscriptionsRepo.remove(subscription);
    return { message: 'Subscription deleted successfully' };
  }

  async getUserAlerts(userId: number, query: QueryAlertsDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    const qb = this.alertsRepo
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.subscription', 'subscription')
      .where('alert.user_id = :userId', { userId })
      .orderBy('alert.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        pageCount: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getAlertById(id: number, userId: number) {
    const alert = await this.alertsRepo
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.subscription', 'subscription')
      .where('alert.id = :id', { id })
      .andWhere('alert.user_id = :userId', { userId })
      .getOne();

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    return alert;
  }

  async createAlertsForVerifiedIncident(incident: Incident) {
    const subscriptions = await this.subscriptionsRepo.find();

    for (const sub of subscriptions) {
      if (!this.matchesCategoryPreference(sub, incident)) {
        continue;
      }

      if (!this.matchesGeoFilter(sub, incident)) {
        continue;
      }

      const existingAlert = await this.alertsRepo.findOne({
        where: {
          incidentId: incident.id,
          subscriptionId: sub.id,
        },
      });

      if (existingAlert) {
        continue;
      }

      const alert = this.alertsRepo.create({
        userId: sub.userId,
        incidentId: incident.id,
        subscriptionId: sub.id,
        deliveredAt: null,
      });

      await this.alertsRepo.save(alert);
    }
  }

  private validateGeoSubscription(dto: CreateAlertSubscriptionDto) {
    const hasGeoFields = [dto.centerLat, dto.centerLong, dto.radiusKm].some(
      (value) => value != null,
    );

    if (!hasGeoFields) {
      return;
    }

    if (
      dto.centerLat == null ||
      dto.centerLong == null ||
      dto.radiusKm == null
    ) {
      throw new BadRequestException(
        'centerLat, centerLong, and radiusKm must all be provided together',
      );
    }

    if (dto.radiusKm <= 0) {
      throw new BadRequestException('radiusKm must be greater than 0');
    }
  }

  private matchesCategoryPreference(
    subscription: AlertSubscription,
    incident: Incident,
  ) {
    if (!subscription.categoryPreference) {
      return true;
    }

    return subscription.categoryPreference === String(incident.type);
  }

  private matchesGeoFilter(
    subscription: AlertSubscription,
    incident: Incident,
  ) {
    if (
      subscription.centerLat == null ||
      subscription.centerLong == null ||
      subscription.radiusKm == null
    ) {
      return true;
    }

    const distanceKm = haversineKm(
      Number(subscription.centerLat),
      Number(subscription.centerLong),
      Number(incident.locationLat),
      Number(incident.locationLong),
    );

    return distanceKm <= Number(subscription.radiusKm);
  }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;
  const deltaLat = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}
