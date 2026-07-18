import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AttributeService } from './attribute.service';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { CreateAttributeValueDto } from './dto/create-attribute-value.dto';
import { QueryAttributeDto } from './dto/query-attribute.dto';
import { Attribute } from './attribute.entity';
import { AttributeValue } from './attribute-value.entity';

@ApiTags('Attributes')
@Controller('api/attributes')
export class AttributeController {
  constructor(private readonly attributeService: AttributeService) {}

  @Get()
  @ApiOperation({ summary: 'Get all attributes with their values' })
  @ApiResponse({ status: 200, description: 'Returns list of attributes' })
  async findAll(@Query() query: QueryAttributeDto) {
    return this.attributeService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attribute by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns an attribute with its values',
  })
  @ApiResponse({ status: 404, description: 'Attribute not found' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Attribute> {
    return this.attributeService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new attribute' })
  @ApiResponse({ status: 201, description: 'Attribute created successfully' })
  @ApiResponse({ status: 409, description: 'Attribute name already exists' })
  async create(
    @Body() createAttributeDto: CreateAttributeDto,
  ): Promise<Attribute> {
    return this.attributeService.create(createAttributeDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an attribute' })
  @ApiResponse({ status: 200, description: 'Attribute updated successfully' })
  @ApiResponse({ status: 404, description: 'Attribute not found' })
  @ApiResponse({ status: 409, description: 'Attribute name already exists' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() createAttributeDto: CreateAttributeDto,
  ): Promise<Attribute> {
    return this.attributeService.update(id, createAttributeDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an attribute' })
  @ApiResponse({ status: 204, description: 'Attribute deleted successfully' })
  @ApiResponse({ status: 404, description: 'Attribute not found' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.attributeService.remove(id);
  }

  @Post(':id/values')
  @ApiOperation({ summary: 'Add a value to an attribute' })
  @ApiResponse({ status: 201, description: 'Value added successfully' })
  @ApiResponse({ status: 404, description: 'Attribute not found' })
  @ApiResponse({
    status: 409,
    description: 'Value already exists for this attribute',
  })
  async addValue(
    @Param('id', ParseIntPipe) id: number,
    @Body() createAttributeValueDto: CreateAttributeValueDto,
  ): Promise<AttributeValue> {
    return this.attributeService.addValue(id, createAttributeValueDto);
  }

  @Delete(':attributeId/values/:valueId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a value from an attribute' })
  @ApiResponse({ status: 204, description: 'Value removed successfully' })
  @ApiResponse({ status: 404, description: 'Attribute or value not found' })
  async removeValue(
    @Param('attributeId', ParseIntPipe) attributeId: number,
    @Param('valueId', ParseIntPipe) valueId: number,
  ): Promise<void> {
    await this.attributeService.removeValue(attributeId, valueId);
  }
}
