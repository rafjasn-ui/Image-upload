import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUrlToImages1774357552045 implements MigrationInterface {
    name = 'AddUrlToImages1774357552045'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" ADD "url" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "url"`);
    }

}
