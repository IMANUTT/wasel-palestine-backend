import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { Checkpoint } from '../checkpoints/checkpoint.entity';
import { EstimateRouteDto } from './estimate-route.dto';
import { RouteEstimation } from './route-estimation.entity';

const EARTH_RADIUS_KM = 6371;
const DEFAULT_SPEED_KMH = 35;
const ROUTE_SAMPLE_STEPS = 24;
const CHECKPOINT_INFLUENCE_KM = 2.5;
const MINUTES_PER_CHECKPOINT_NEAR_ROUTE = 12;
const AVOID_ZONE_PENALTY_MINUTES = 20;

interface OpenRouteServiceResponse {
  routes?: Array<{
    summary?: {
      distance?: number;
      duration?: number;
    };
  }>;
}

@Injectable()
export class RoutesService {
  constructor(
    @InjectRepository(Checkpoint)
    private readonly checkpointsRepo: Repository<Checkpoint>,

    @InjectRepository(RouteEstimation)
    private readonly routeRepo: Repository<RouteEstimation>,
  ) {}

  async estimate(dto: EstimateRouteDto) {
    this.validateAvoidArea(dto);

    const speedKmh = dto.averageSpeedKmh ?? DEFAULT_SPEED_KMH;

    let baseDistanceKm: number;
    let baseDurationMinutes: number;
    let source = 'OpenRouteService';
    let metadata: Record<string, unknown> = {
      method: 'ors_directions_v2',
    };

    try {
      const ors = await this.fetchRouteFromORS(dto);

      baseDistanceKm = ors.distanceKm;
      baseDurationMinutes = ors.durationMinutes;

      metadata = {
        ...metadata,
        assumptions: [
          'Distance and duration are returned by OpenRouteService directions API',
          `Average speed hint ${speedKmh} km/h is kept only for compatibility with existing heuristic metadata`,
        ],
        orsSummary: {
          distanceKm: round3(ors.distanceKm),
          durationMinutes: round1(ors.durationMinutes),
        },
      };
    } catch (error: unknown) {
      const distanceKm = haversineKm(
        dto.fromLat,
        dto.fromLong,
        dto.toLat,
        dto.toLong,
      );

      baseDistanceKm = distanceKm;
      baseDurationMinutes = (distanceKm / speedKmh) * 60;
      source = 'HeuristicFallback';

      metadata = {
        method: 'haversine_heuristic_fallback_v1',
        fallbackReason: getAxiosErrorMessage(error, 'ORS request failed'),
        assumptions: [
          'Straight-line (great-circle) distance between endpoints',
          `Nominal average speed ${speedKmh} km/h (heuristic, not live traffic)`,
          'Actual roads may be longer; this is a coarse lower bound on road distance',
        ],
      };
    }

    let durationMinutes = baseDurationMinutes;

    let checkpointAdjustment = 0;
    if (dto.avoidCheckpoints) {
      const { nearby, adjustment } = await this.checkpointPenalty(
        dto.fromLat,
        dto.fromLong,
        dto.toLat,
        dto.toLong,
      );

      checkpointAdjustment = adjustment;
      durationMinutes += adjustment;

      if (nearby.length > 0) {
        metadata.checkpointsNearRoute = nearby;
        metadata.checkpointDurationAdjustmentMinutes = round1(adjustment);
      }
    }

    let avoidAreaAdjustment = 0;
    if (
      dto.avoidAreaCenterLat != null &&
      dto.avoidAreaCenterLong != null &&
      dto.avoidAreaRadiusKm != null
    ) {
      const hit = segmentPassesNearPoint(
        dto.fromLat,
        dto.fromLong,
        dto.toLat,
        dto.toLong,
        dto.avoidAreaCenterLat,
        dto.avoidAreaCenterLong,
        dto.avoidAreaRadiusKm,
      );

      if (hit.within) {
        avoidAreaAdjustment = AVOID_ZONE_PENALTY_MINUTES;
        durationMinutes += avoidAreaAdjustment;

        metadata.avoidArea = {
          centerLat: dto.avoidAreaCenterLat,
          centerLong: dto.avoidAreaCenterLong,
          radiusKm: dto.avoidAreaRadiusKm,
          reason:
            'Path intersects the avoidance radius; extra time added as a simple detour heuristic',
          closestSampleDistanceKm: hit.closestKm,
        };
        metadata.avoidAreaDurationAdjustmentMinutes = avoidAreaAdjustment;
      } else {
        metadata.avoidArea = {
          centerLat: dto.avoidAreaCenterLat,
          centerLong: dto.avoidAreaCenterLong,
          radiusKm: dto.avoidAreaRadiusKm,
          closestSampleDistanceKm: hit.closestKm,
          note: 'Path samples stay outside the avoidance radius; no penalty',
        };
      }
    }

    const finalMetadata = {
      ...metadata,
      totalHeuristicAdjustmentsMinutes: round1(
        checkpointAdjustment + avoidAreaAdjustment,
      ),
    };

    const saved = await this.routeRepo.save({
      fromLat: dto.fromLat,
      fromLong: dto.fromLong,
      toLat: dto.toLat,
      toLong: dto.toLong,
      avoidCheckpoints: dto.avoidCheckpoints ?? false,
      distanceKm: round3(baseDistanceKm),
      durationMinutes: round1(durationMinutes),
      source,
      metadata: finalMetadata,
    });

    return {
      id: saved.id,
      source,
      distanceKm: round3(baseDistanceKm),
      durationMinutes: round1(durationMinutes),
      metadata: finalMetadata,
      createdAt: saved.createdAt,
    };
  }

  async findAllSaved() {
    return this.routeRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOneSaved(id: number) {
    return this.routeRepo.findOneBy({ id });
  }

  private async fetchRouteFromORS(dto: EstimateRouteDto) {
    const apiKey = process.env.ORS_API_KEY;

    if (!apiKey) {
      throw new BadRequestException('ORS_API_KEY is missing in .env');
    }

    const response = await axios.post<OpenRouteServiceResponse>(
      'https://api.openrouteservice.org/v2/directions/driving-car',
      {
        coordinates: [
          [dto.fromLong, dto.fromLat],
          [dto.toLong, dto.toLat],
        ],
      },
      {
        headers: {
          Authorization: apiKey,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      },
    );

    const route = response.data.routes?.[0];
    const distance = route?.summary?.distance;
    const duration = route?.summary?.duration;

    if (distance == null || duration == null) {
      throw new BadRequestException('No route returned from OpenRouteService');
    }

    return {
      distanceKm: distance / 1000,
      durationMinutes: duration / 60,
    };
  }

  private validateAvoidArea(dto: EstimateRouteDto) {
    const parts = [
      dto.avoidAreaCenterLat,
      dto.avoidAreaCenterLong,
      dto.avoidAreaRadiusKm,
    ].filter((value) => value != null);

    if (parts.length === 0) {
      return;
    }

    if (parts.length !== 3) {
      throw new BadRequestException(
        'avoidAreaCenterLat, avoidAreaCenterLong, and avoidAreaRadiusKm must all be provided together',
      );
    }
  }

  private async checkpointPenalty(
    fromLat: number,
    fromLong: number,
    toLat: number,
    toLong: number,
  ) {
    const checkpoints = await this.checkpointsRepo.find({
      where: { isActive: true },
    });

    const nearby: { id: number; name: string; distanceKm: number }[] = [];

    for (const cp of checkpoints) {
      const lat = Number(cp.locationLat);
      const lng = Number(cp.locationLong);
      const dMin = minDistancePointToSegmentKm(
        lat,
        lng,
        fromLat,
        fromLong,
        toLat,
        toLong,
        ROUTE_SAMPLE_STEPS,
      );

      if (dMin <= CHECKPOINT_INFLUENCE_KM) {
        nearby.push({
          id: cp.id,
          name: cp.name,
          distanceKm: round3(dMin),
        });
      }
    }

    const adjustment = nearby.length * MINUTES_PER_CHECKPOINT_NEAR_ROUTE;
    return { nearby, adjustment };
  }
}

function getAxiosErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const responseData: unknown = error.response?.data;

  if (
    typeof responseData === 'object' &&
    responseData &&
    'error' in responseData &&
    typeof responseData.error === 'object' &&
    responseData.error &&
    hasStringMessage(responseData.error)
  ) {
    return responseData.error.message;
  }

  if (hasStringMessage(responseData)) {
    return responseData.message;
  }

  return error.message || fallback;
}

function hasStringMessage(value: unknown): value is { message: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string'
  );
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function minDistancePointToSegmentKm(
  pointLat: number,
  pointLon: number,
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number,
  steps: number,
): number {
  let min = Infinity;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = aLat + (bLat - aLat) * t;
    const lon = aLon + (bLon - aLon) * t;
    const d = haversineKm(pointLat, pointLon, lat, lon);
    if (d < min) min = d;
  }

  return min;
}

function segmentPassesNearPoint(
  fromLat: number,
  fromLong: number,
  toLat: number,
  toLong: number,
  centerLat: number,
  centerLong: number,
  radiusKm: number,
): { within: boolean; closestKm: number } {
  let closestKm = Infinity;

  for (let i = 0; i <= ROUTE_SAMPLE_STEPS; i++) {
    const t = i / ROUTE_SAMPLE_STEPS;
    const lat = fromLat + (toLat - fromLat) * t;
    const lon = fromLong + (toLong - fromLong) * t;
    const d = haversineKm(lat, lon, centerLat, centerLong);
    if (d < closestKm) closestKm = d;
  }

  return { within: closestKm <= radiusKm, closestKm: round3(closestKm) };
}

function round3(n: number) {
  return Math.round(n * 1000) / 1000;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
