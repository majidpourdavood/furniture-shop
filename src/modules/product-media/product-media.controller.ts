import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductMediaService } from './product-media.service';
import { CreateProductMediaDto } from './dto/create-product-media.dto';

@ApiTags('Product Media')
@Controller('api/media')
export class ProductMediaController {
  constructor(private readonly mediaService: ProductMediaService) {}

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get media for a product' })
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.mediaService.findByProduct(productId);
  }

  @Get('variant/:variantId')
  @ApiOperation({ summary: 'Get media for a variant' })
  findByVariant(@Param('variantId', ParseIntPipe) variantId: number) {
    return this.mediaService.findByVariant(variantId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a media entry' })
  create(@Body() dto: CreateProductMediaDto) {
    return this.mediaService.create(dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a media entry' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mediaService.remove(id);
  }
}
