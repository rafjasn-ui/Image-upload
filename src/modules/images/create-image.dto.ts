import {
    IsString,
    IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateImageDto {
    @ApiProperty({ example: 'Image', description: 'Image title' })
    @IsString()
    title: string;

    @ApiProperty({ example: 'Beach sunset', description: 'Image width' })
    @IsNumber()
    @Type(() => Number)
    width: number;

    @ApiProperty({ example: 'Beach sunset', description: 'Image height' })
    @IsNumber()
    @Type(() => Number)
    height: number;
}