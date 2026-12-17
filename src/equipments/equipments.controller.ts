
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { EquipmentsService } from './equipments.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

import {
  createEquipmentSchema,
  updateEquipmentSchema,
  equipmentQuerySchema,
  equipmentSearchSchema,
} from './equipment.schema.js';

import type {
  EquipmentQuery,
  EquipmentSearchQuery,
  CreateEquipmentInput,
  UpdateEquipmentInput,
} from './equipment.schema.js';

@Controller({
  path: 'equipments',
  version: '1',
})
export class EquipmentsController {
  constructor(
    private readonly service: EquipmentsService,
  ) {}

  // GET /v1/equipments
  @Get()
  findAll(
    @Query(new ZodValidationPipe(equipmentQuerySchema))
    query: EquipmentQuery,
  ) {
    return this.service.findAll(
      query.category,
      query.page,
      query.limit,
    );
  }

  // GET /v1/equipments/search
  @Get('search')
  search(
    @Query(new ZodValidationPipe(equipmentSearchSchema))
    query: EquipmentSearchQuery,
  ) {
    return this.service.search(query.q);
  }

  // GET /v1/equipments/:id
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOne(id);
  }

  // POST /v1/equipments
  @Post()
  create(
    @Body(new ZodValidationPipe(createEquipmentSchema))
    dto: CreateEquipmentInput,
  ) {
    return this.service.create(dto);
  }

  // PATCH /v1/equipments/:id
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateEquipmentSchema))
    dto: UpdateEquipmentInput,
  ) {
    return this.service.update(id, dto);
  }

  // DELETE /v1/equipments/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    this.service.remove(id);
  }
}
