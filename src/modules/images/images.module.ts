// users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Image } from '../../database/entities/image.entity';
import { ImagesService } from './images.service';
import { ImagesController } from './images.controller';
import { S3ClientProvider } from '../../common/aws/s3.client';

@Module({
    imports: [TypeOrmModule.forFeature([Image])],
    controllers: [ImagesController],
    providers: [ImagesService, S3ClientProvider],
})

export class ImagesModule { } 