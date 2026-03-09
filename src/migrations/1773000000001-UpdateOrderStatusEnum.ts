import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateOrderStatusEnum1773000000001 implements MigrationInterface {
  name = 'UpdateOrderStatusEnum1773000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    CREATE TYPE "orders_status_enum_new" AS ENUM('CREATED', 'PAID', 'CANCELLED', 'PENDING', 'PROCESSED');
  `);

    await queryRunner.query(`
    ALTER TABLE "orders" ALTER COLUMN "status" DROP DEFAULT;
  `);

    await queryRunner.query(`
    ALTER TABLE "orders" ALTER COLUMN "status" TYPE "orders_status_enum_new" USING status::text::orders_status_enum_new;
  `);

    await queryRunner.query(`
    ALTER TABLE "orders" ALTER COLUMN "status" SET DEFAULT 'PENDING';
  `);

    await queryRunner.query(`
    DROP TYPE "orders_status_enum";
  `);

    await queryRunner.query(`
    ALTER TYPE "orders_status_enum_new" RENAME TO "orders_status_enum";
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // створюємо старий enum
    await queryRunner.query(
      `CREATE TYPE "public"."orders_status_enum_old" AS ENUM('CREATED', 'PAID', 'CANCELLED')`,
    );

    // змінюємо колонку на старий enum
    await queryRunner.query(
      `ALTER TABLE "orders" ALTER COLUMN "status" TYPE "public"."orders_status_enum_old" USING "status"::text::"public"."orders_status_enum_old"`,
    );

    // повертаємо старий default
    await queryRunner.query(`ALTER TABLE "orders" ALTER COLUMN "status" SET DEFAULT 'CREATED'`);

    // видаляємо новий enum
    await queryRunner.query(`DROP TYPE "public"."orders_status_enum"`);

    // перейменовуємо старий enum назад
    await queryRunner.query(
      `ALTER TYPE "public"."orders_status_enum_old" RENAME TO "orders_status_enum"`,
    );
  }
}
