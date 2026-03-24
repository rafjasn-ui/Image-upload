import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { dataSourceOptions } from './data-source';
import { ImagesModule } from './modules/images/images.module';

@Module({
    imports: [
        ImagesModule,
        TypeOrmModule.forRoot({
            ...dataSourceOptions,
            synchronize: false,
        }),
        ConfigModule.forRoot({ isGlobal: true }),
    ],
    controllers: [AppController],
    providers: [AppService],
})

export class AppModule { }
