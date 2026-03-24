import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ImagesService } from './images.service';
import { Image } from '../../database/entities/image.entity';
import { S3Client } from '@aws-sdk/client-s3';
import { S3_CLIENT } from '../../common/aws/s3.client';
import { CreateImageDto } from './create-image.dto';


jest.mock('sharp', () => () => ({
    resize: jest.fn().mockReturnThis(),
    toBuffer: jest.fn().mockResolvedValue(Buffer.from('resized')),
}));

describe('ImagesService', () => {
    let service: ImagesService;
    let imageRepo: jest.Mocked<Repository<Image>>;
    let s3: jest.Mocked<S3Client>;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            providers: [
                ImagesService,
                {
                    provide: getRepositoryToken(Image),
                    useValue: {
                        findOneBy: jest.fn(),
                        findAndCount: jest.fn(),
                        create: jest.fn(),
                        save: jest.fn(),
                        delete: jest.fn(),
                    }
                },
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn().mockReturnValue('test-bucket'),
                    }
                },
                {
                    provide: S3_CLIENT,
                    useValue: { send: jest.fn() }
                },
            ],
        }).compile();

        service = module.get(ImagesService);
        imageRepo = module.get(getRepositoryToken(Image));
        s3 = module.get(S3_CLIENT);
    });

    describe('find', () => {
        it('should return paginated images', async () => {
            const result: [Image[], number] = [[{ id: '0000' } as Image], 1];
            imageRepo.findAndCount.mockResolvedValue(result);

            expect(await service.find({ page: 1, limit: 10 })).toEqual(result);
            expect(imageRepo.findAndCount).toHaveBeenCalledWith({
                where: {},
                skip: 0,
                take: 10,
            });
        });

        it('should filter by title when provided', async () => {
            const result: [Image[], number] = [[{ id: '0000', title: 'title' } as Image], 1];
            imageRepo.findAndCount.mockResolvedValue(result);

            await service.find({ title: 'title', page: 1, limit: 10 });
            expect(imageRepo.findAndCount).toHaveBeenCalledWith({
                where: { title: expect.anything() },
                skip: 0,
                take: 10,
            });
        });

        it('should return empty array when no images found', async () => {
            imageRepo.findAndCount.mockResolvedValue([[], 0]);
            expect(await service.find({})).toEqual([[], 0]);
        });
    });

    describe('findOne', () => {
        it('should return image if found', async () => {
            const image = { id: '0000' } as Image;
            imageRepo.findOneBy.mockResolvedValue(image);

            expect(await service.findOne('0000')).toEqual(image);
            expect(imageRepo.findOneBy).toHaveBeenCalledWith({ id: '0000' });
        });

        it('should throw NotFoundException if image not found', async () => {
            imageRepo.findOneBy.mockResolvedValue(null);
            await expect(service.findOne('0000')).rejects.toThrow(NotFoundException);
        });
    });

    describe('create', () => {
        const dto = { title: 'Test', width: 100, height: 100 };
        const file = {
            buffer: Buffer.from('fake-image'),
            originalname: 'test.jpg',
            mimetype: 'image/jpeg',
        } as Express.Multer.File;

        it('should upload to s3 and save to db', async () => {
            const image = { id: '0000', ...dto } as Image;
            s3.send.mockResolvedValue({} as never);
            imageRepo.create.mockReturnValue(image);
            imageRepo.save.mockResolvedValue(image);

            const result = await service.create(dto as CreateImageDto, file);
            expect(s3.send).toHaveBeenCalledTimes(1);
            expect(imageRepo.save).toHaveBeenCalledTimes(1);
            expect(result).toEqual(image);
        });

        it('should throw InternalServerErrorException if s3 upload fails', async () => {
            s3.send.mockRejectedValue(new Error('S3 error'));
            await expect(service.create(dto as CreateImageDto, file))
                .rejects.toThrow(InternalServerErrorException);
            expect(imageRepo.save).not.toHaveBeenCalled();
        });
    });

    describe('remove', () => {
        it('should delete from s3 and db', async () => {
            const image = { id: '0000', url: 'https://test-bucket.s3.amazonaws.com/0000.jpg' } as Image;
            imageRepo.findOneBy.mockResolvedValue(image);
            s3.send.mockResolvedValue({} as never);
            imageRepo.delete.mockResolvedValue({} as any);

            await service.remove('0000');
            expect(s3.send).toHaveBeenCalledTimes(1);
            expect(imageRepo.delete).toHaveBeenCalledWith('0000');
        });

        it('should throw NotFoundException if image does not exist', async () => {
            imageRepo.findOneBy.mockResolvedValue(null);
            await expect(service.remove('0000')).rejects.toThrow(NotFoundException);
            expect(s3.send).not.toHaveBeenCalled();
        });

        it('should throw InternalServerErrorException if s3 delete fails', async () => {
            const image = { id: '0000', url: 'https://test-bucket.s3.amazonaws.com/0000.jpg' } as Image;
            imageRepo.findOneBy.mockResolvedValue(image);
            s3.send.mockRejectedValue(new Error('S3 error'));

            await expect(service.remove('0000')).rejects.toThrow(InternalServerErrorException);
            expect(imageRepo.delete).not.toHaveBeenCalled();
        });
    });
});