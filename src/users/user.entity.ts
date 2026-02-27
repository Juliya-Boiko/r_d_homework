import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from '../orders/order.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { FileRecord } from '../files/file-record.entity';
import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Entity('users') // клас відповідає таблиці users у PostgreSQL
@Index('IDX_users_email_unique', ['email'], { unique: true }) // унікальний індекс на email
@Index('IDX_users_avatar_file_id', ['avatarFileId'])
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid') // первинний ключ, автоматично генерується UUID
  id: string;

  @Field(() => String)
  @Column({ type: 'varchar', length: 320 })
  email: string;

  @Field(() => String)
  @Column({
    type: 'varchar',
    length: 255,
    name: 'password_hash',
    nullable: true,
    select: false,
  })
  passwordHash?: string | null;

  @Column({
    type: 'enum',
    enum: UserRole,
    array: true,
    default: '{}',
  })
  roles: UserRole[];

  @Column({
    type: 'text',
    array: true,
    default: () => 'ARRAY[]::text[]',
  })
  scopes: string[];

  @Column({ type: 'uuid', name: 'avatar_file_id', nullable: true })
  avatarFileId: string | null;

  @ManyToOne(() => FileRecord, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'avatar_file_id' })
  avatarFile: FileRecord | null;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[]; // зв'язок "один юзер-до-багатьох замовлень"

  @Field(() => GraphQLISODateTime)
  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Field(() => GraphQLISODateTime)
  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
