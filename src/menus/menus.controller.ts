import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';
import { MenusService } from './menus.service.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Get()
  findAll(@Query('shop') shop?: string, @Query('maxPrice') maxPrice?: string) {
    let parsedMaxPrice: number | undefined;
    if (maxPrice !== undefined) {
      if (!/^\d+$/.test(maxPrice)) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
      parsedMaxPrice = Number(maxPrice);
      if (!Number.isSafeInteger(parsedMaxPrice)) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
    }
    return this.service.findAll(shop, parsedMaxPrice);
  }

  @Get('search')
  search(@Query('q') q = '') {
    return this.service.search(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    this.service.remove(id);
  }
}
