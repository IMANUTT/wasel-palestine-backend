import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'action_type' })
  actionType!: string;

  @Column({ name: 'performed_by' })
  performedById!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'performed_by' })
  performedBy!: User;

  @Column({ name: 'entity_name' })
  entityName!: string;

  @Column({ name: 'entity_id' })
  entityId!: number;

  @Column({ name: 'action_details', type: 'text' })
  actionDetails!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
