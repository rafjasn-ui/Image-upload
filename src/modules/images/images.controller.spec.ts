import { ImagesService } from './images.service';
import { ImagesController } from './images.controller';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateImageDto } from './create-image.dto';
import { FindImagesDto } from './find-image.dto';
import { Image } from '../../database/entities/image.entity';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('ImagesController', () => {
    let controller: ImagesController;
    let service: jest.Mocked<ImagesService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ImagesController],
            providers: [
                { provide: ImagesService, useValue: { find: jest.fn(), findOne: jest.fn(), create: jest.fn(), remove: jest.fn() } },
            ],
        }).compile();

        controller = module.get(ImagesController);
        service = module.get(ImagesService);
    });

    it('should call findOne with id', async () => {
        const image = { id: '0000' } as Image;
        service.findOne.mockResolvedValue(image);

        expect(await controller.findOne('0000')).toEqual(image);
        expect(service.findOne).toHaveBeenCalledWith('0000');
    });

    it('should propagate NotFoundException from service', async () => {
        service.findOne.mockRejectedValue(new NotFoundException());

        await expect(controller.findOne('0000')).rejects.toThrow(NotFoundException);
    });

    it('should call find with query', async () => {
        const query = { title: 'Test', page: 1, limit: 10 } as FindImagesDto;
        const result: [Image[], number] = [[{ id: '0000' } as Image], 1];
        service.find.mockResolvedValue(result);

        expect(await controller.find(query)).toEqual(result);
        expect(service.find).toHaveBeenCalledWith(query);
    });

    it('should call find with empty query', async () => {
        const result: [Image[], number] = [[], 0];
        service.find.mockResolvedValue(result);

        expect(await controller.find({} as FindImagesDto)).toEqual(result);
        expect(service.find).toHaveBeenCalledWith({});
    });

    it('should call create with dto and file', async () => {
        const dto = { title: 'Test', width: 100, height: 100 } as CreateImageDto;
        const file = { buffer: Buffer.from('') } as Express.Multer.File;
        const image = { id: '0000' } as Image;
        service.create.mockResolvedValue(image);

        expect(await controller.create(dto, file)).toEqual(image);
        expect(service.create).toHaveBeenCalledWith(dto, file);
    });

    it('should propagate InternalServerErrorException if upload fails', async () => {
        service.create.mockRejectedValue(new InternalServerErrorException());

        await expect(controller.create({} as CreateImageDto, {} as Express.Multer.File))
            .rejects.toThrow(InternalServerErrorException);
    });

    it('should call remove with id', async () => {
        await controller.remove('0000');

        expect(service.remove).toHaveBeenCalledWith('0000');
    });

    it('should propagate NotFoundException if image does not exist', async () => {
        service.remove.mockRejectedValue(new NotFoundException());

        await expect(controller.remove('0000')).rejects.toThrow(NotFoundException);
    });

    it('should propagate InternalServerErrorException if delete fails', async () => {
        service.remove.mockRejectedValue(new InternalServerErrorException());

        await expect(controller.remove('0000')).rejects.toThrow(InternalServerErrorException);
    });
});