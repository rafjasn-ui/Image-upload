import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { ValidationPipe } from '@nestjs/common';
import { S3_CLIENT } from '../src/common/aws/s3.client';
import { Repository } from 'typeorm';
import { Image } from '../src/database/entities/image.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { v4 as uuid } from 'uuid';

describe('Images (e2e)', () => {
    let app: INestApplication<App>;
    let repository: Repository<Image>;
    const mockS3Client = { send: jest.fn().mockResolvedValue({}) };

    beforeAll(async () => {

        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).overrideProvider(S3_CLIENT)
            .useValue(mockS3Client).compile();

        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();

        repository = module.get<Repository<Image>>(getRepositoryToken(Image));
    });

    afterAll(() => app.close());

    it('GET /images — returns list', () => {
        return request(app.getHttpServer())
            .get('/images')
            .expect(200);
    });

    it('GET /images/:id — returns 200 if file found', async () => {

        const id = uuid();

        const testImage = await repository.save({
            id,
            title: 'Delete Me',
            width: 100,
            height: 100,
            url: 'https://bucket.s3.amazonaws.com/file.jpg'
        });

        return request(app.getHttpServer())
            .get(`/images/${id}`)
            .expect(200);
    });



    it('GET /images/:id — returns 400 for invalid uuid', () => {
        return request(app.getHttpServer())
            .get('/images/not-a-uuid')
            .expect(400);
    });

    it('GET /images/:id — returns 404 if no file found', () => {
        return request(app.getHttpServer())
            .get('/images/00000000-0000-0000-0000-000000000000')
            .expect(404);
    });

    it('POST /images - should upload and return image data', () => {
        return request(app.getHttpServer())
            .post('/images')
            .field('title', 'My Test Image')
            .field('width', 800)
            .field('height', 600)
            .attach('file', './test/test-image.jpg')
            .expect(201)
            .expect((res) => {
                expect(res.body).toHaveProperty('id');
                expect(res.body.url).toContain('s3.amazonaws.com');
            });
    });

    it('POST /images — returns 400 if no file attached', () => {
        return request(app.getHttpServer())
            .post('/images')
            .send({ title: 'Test', width: 100, height: 100 })
            .expect(400);
    });

    it('DELETE /images/:id - returns 200 and calls S3 delete', async () => {
        const testImage = await repository.save({
            id: uuid(),
            title: 'Delete Me',
            width: 100,
            height: 100,
            url: 'https://bucket.s3.amazonaws.com/file.jpg'
        });

        await request(app.getHttpServer())
            .delete(`/images/${testImage.id}`)
            .expect(200);

        expect(mockS3Client.send).toHaveBeenCalled();

        const found = await repository.findOneBy({ id: testImage.id });
        expect(found).toBeNull();
    });

    it('DELETE /images/:id - returns 404 if no file found', () => {
        return request(app.getHttpServer())
            .delete('/images/00000000-0000-0000-0000-000000000000')
            .send({ title: 'Test', width: 100, height: 100 })
            .expect(404);
    });
});