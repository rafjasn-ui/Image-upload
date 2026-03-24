import { Injectable, NotFoundException, Inject, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Image } from '../../database/entities/image.entity';
import { FindImagesDto } from './find-image.dto';
import { CreateImageDto } from './create-image.dto';
import { v4 as uuid } from 'uuid';
import { extname/* , basename */ } from 'path';
import sharp from 'sharp';
import { ConfigService } from '@nestjs/config';
// import { unlink } from 'fs/promises';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { S3_CLIENT } from '../../common/aws/s3.client';


@Injectable()
export class ImagesService {
    constructor(
        @InjectRepository(Image)
        private readonly imageRepo: Repository<Image>,
        private readonly configService: ConfigService,
        @Inject(S3_CLIENT) private readonly s3: S3Client
    ) { }

    find(query: FindImagesDto): Promise<[Image[], number]> {
        const { title, page = 1, limit = 10 } = query;

        return this.imageRepo.findAndCount({
            where: {
                ...(title && { title: Like(`%${title}%`) }),
            },
            skip: (page - 1) * limit,
            take: limit,
        });
    }


    async findOne(id: string): Promise<Image> {
        const image = await this.imageRepo.findOneBy({ id });

        if (!image) {
            throw new NotFoundException(`Image not found`);
        }

        return image;
    }

    async create(dto: CreateImageDto, file: Express.Multer.File): Promise<Image> {
        const id = uuid();
        const filename = `${id}${extname(file.originalname)}`;
        const bucket = this.configService.get('AWS_S3_BUCKET');

        const buffer = await sharp(file.buffer)
            .resize(dto.width, dto.height, { fit: 'cover' })
            .toBuffer();

        try {
            await this.s3.send(new PutObjectCommand({
                Bucket: bucket,
                Key: filename,
                Body: buffer,
                ContentType: file.mimetype,
            }));

        } catch (error) {
            throw new InternalServerErrorException('Failed to upload image to storage');
        }

        const url = `https://${bucket}.s3.amazonaws.com/${filename}`;

        const image = this.imageRepo.create({
            ...dto,
            id,
            url,
        });

        return this.imageRepo.save(image);
    }

    async remove(id: string) {
        const image = await this.findOne(id);
        const bucket = this.configService.get('AWS_S3_BUCKET');

        const filename = image.url.split('/').pop();

        try {
            await this.s3.send(new DeleteObjectCommand({
                Bucket: bucket,
                Key: filename,
            }));
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete image from storage');
        }

        await this.imageRepo.delete(id);
    }


    // local file system
    /*  async create(dto: CreateImageDto, file: Express.Multer.File): Promise<Image> {
            const id = uuid();
            const filename = `${id}`;
            const path = `uploads/${filename}${extname(file.originalname)}`;
            const url = `${this.configService.get('APP_URL')}/${path}`;
    
    
            await sharp(file.buffer)
                .resize(dto.width, dto.height, { fit: 'cover' })
                .toFile(path);
    
    
            const user = this.imageRepo.create({
                ...dto,
                id,
                url
            });
    
    
            return this.imageRepo.save(user);
        }
    
        async remove(id: string) {
            const image = await this.findOne(id)
    
            const filename = basename(image.url);
    
            await unlink(`uploads/${filename}`);
    
            await this.imageRepo.delete(id);
        } */
}