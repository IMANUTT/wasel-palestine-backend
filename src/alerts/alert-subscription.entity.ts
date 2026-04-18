import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Alert } from './alert.entity';

@Entity('subscriptions')
export class AlertSubscription {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'area_name', type: 'varchar', length: 100, nullable: true })
  areaName!: string | null;

  @Column({ name: 'center_lat', type: 'numeric', nullable: true })
  centerLat!: number | null;

  @Column({ name: 'center_long', type: 'numeric', nullable: true })
  centerLong!: number | null;

  @Column({ name: 'radius_km', type: 'numeric', nullable: true })
  radiusKm!: number | null;

  @Column({
    name: 'category_preference',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  categoryPreference!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => Alert, (alert) => alert.subscription)
  alerts!: Alert[];
}
