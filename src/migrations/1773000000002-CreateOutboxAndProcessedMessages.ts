import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOutboxAndProcessedMessages1773000000002 implements MigrationInterface {
  name = 'CreateOutboxAndProcessedMessages1773000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // outbox_status_enum
    await queryRunner.query(
      `CREATE TYPE "public"."outbox_status_enum" AS ENUM('PENDING', 'SENT', 'FAILED')`,
    );

    // outbox_messages table
    await queryRunner.query(
      `CREATE TABLE "outbox_messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "type" character varying(100) NOT NULL,
        "payload" jsonb NOT NULL,
        "status" "public"."outbox_status_enum" NOT NULL DEFAULT 'PENDING',
        "attempts" integer NOT NULL DEFAULT 0,
        "next_attempt_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_outbox_messages" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_outbox_messages_status_next_attempt" ON "outbox_messages" ("status", "next_attempt_at")`,
    );

    // processed_messages table
    await queryRunner.query(
      `CREATE TABLE "processed_messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "scope" character varying(100) NOT NULL,
        "message_id" character varying(200) NOT NULL,
        "idempotency_key" character varying(200),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_processed_messages" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_processed_messages_message_id" ON "processed_messages" ("message_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_processed_messages_idempotency_key" ON "processed_messages" ("idempotency_key") WHERE "idempotency_key" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_processed_messages_idempotency_key"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_processed_messages_message_id"`);
    await queryRunner.query(`DROP TABLE "processed_messages"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_outbox_messages_status_next_attempt"`);
    await queryRunner.query(`DROP TABLE "outbox_messages"`);
    await queryRunner.query(`DROP TYPE "public"."outbox_status_enum"`);
  }
}
