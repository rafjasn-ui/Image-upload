import { ApiProperty } from '@nestjs/swagger';

export class ImageResponseDto {
    @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
    id: string;

    @ApiProperty({ example: 'image' })
    title: string;

    @ApiProperty({ example: 'https://s3.amazonaws.com/my-bucket/550e8400-e29b-41d4-a716-446655440000.jpg' })
    url: string;

    @ApiProperty({ example: 200 })
    height: number;

    @ApiProperty({ example: 200 })
    width: number;
}