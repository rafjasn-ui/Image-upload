// dto/find-images.dto.ts
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class FindImagesDto {
    @ApiProperty({ example: 'Image', description: 'Image title' })
    @IsOptional()
    @IsString()
    title?: string;

    @ApiProperty({ description: 'Page number' })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Type(() => Number)
    page?: number = 1;

    @ApiProperty({ description: "Number of images on a page" })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Type(() => Number)
    limit?: number = 10;
}