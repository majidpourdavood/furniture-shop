import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductVariantService } from './product-variant.service';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';

@ApiTags('Product Variants')
@Controller('api/products/:productId/variants')
export class ProductVariantController {
  constructor(private readonly variantService: ProductVariantService) {}

  @Get()
  @ApiOperation({ summary: 'List variants for a product' })
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.variantService.findByProduct(productId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get variant details' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.variantService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a product variant' })
  create(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateProductVariantDto,
  ) {
    return this.variantService.create({ ...dto, productId });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product variant' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductVariantDto,
  ) {
    return this.variantService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product variant' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.variantService.remove(id);
  }
}
