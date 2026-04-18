import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { AlertSubscription } from './alert-subscription.entity';

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'incident_id' })
  incidentId!: number;

  @Column({ name: 'subscription_id', nullable: true })
  subscriptionId!: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'delivered_at', nullable: true, type: 'timestamp' })
  deliveredAt!: Date | null;

  @ManyToOne(() => AlertSubscription, (subscription) => subscription.alerts, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'subscription_id' })
  subscription!: AlertSubscription | null;
}
