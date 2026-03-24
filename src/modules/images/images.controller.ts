
import { Controller, Get, Post, Delete, Param, Query, Body, ParseUUIDPipe, UploadedFile, UseInterceptors, ParseFilePipe } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express';
import { ImagesService } from './images.service';
import { CreateImageDto } from './create-image.dto'
import { FindImagesDto } from './find-image.dto'
import { ImageResponseDto } from './image-response.dto';
import { memoryStorage } from 'multer';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiParam, ApiResponse } from '@nestjs/swagger';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response-wrapper.decorator';

@ApiTags('images')
@Controller('images')
export class ImagesController {
    constructor(private readonly imagesService: ImagesService) { }

    @Get(':id')
    @ApiOperation({ summary: 'Get a single image by UUID' })
    @ApiParam({ name: 'id', description: 'The UUID of the image', format: 'uuid' })
    @ApiResponse({ status: 200, description: 'Image found.', type: ImageResponseDto })
    @ApiResponse({ status: 400, description: 'Invalid UUID format.' })
    @ApiResponse({ status: 404, description: 'Image not found.' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.imagesService.findOne(id);
    }

    @Get()
    @ApiOperation({ summary: 'Find images with optional filtering' })
    @ApiPaginatedResponse(ImageResponseDto)
    find(@Query() query: FindImagesDto) {
        return this.imagesService.find(query);
    }

    @Post()
    @ApiOperation({ summary: 'Upload and process a new image' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary', description: 'The image file to upload' },
                title: { type: 'string' },
                height: { type: 'number' },
                width: { type: 'number' }
            },
        },
    })
    @ApiResponse({ status: 201, description: 'Image successfully uploaded and processed.', type: ImageResponseDto })
    @ApiResponse({ status: 400, description: 'File is required or invalid data provided.' })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
    create(@Body() dto: CreateImageDto, @UploadedFile(new ParseFilePipe({ fileIsRequired: true })) file: Express.Multer.File) {
        return this.imagesService.create(dto, file);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an image' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiResponse({ status: 200, description: 'Image successfully deleted.' })
    @ApiResponse({ status: 404, description: 'Image not found.' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.imagesService.remove(id);
    }
}