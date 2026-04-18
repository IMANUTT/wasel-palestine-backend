import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('route_estimations')
export class RouteEstimation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'from_lat', type: 'numeric' })
  fromLat!: number;

  @Column({ name: 'from_long', type: 'numeric' })
  fromLong!: number;

  @Column({ name: 'to_lat', type: 'numeric' })
  toLat!: number;

  @Column({ name: 'to_long', type: 'numeric' })
  toLong!: number;

  @Column({ name: 'avoid_checkpoints', default: false })
  avoidCheckpoints!: boolean;

  @Column({ name: 'distance_km', type: 'numeric' })
  distanceKm!: number;

  @Column({ name: 'duration_minutes', type: 'numeric' })
  durationMinutes!: number;

  @Column({ length: 100 })
  source!: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
