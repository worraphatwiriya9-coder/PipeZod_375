import {
  Controller,
  Get,
  Query,
  BadRequestException,
  Delete,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Patch,
  Body,
} from '@nestjs/common';

import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

const MAX_LIMIT = 50;

@Controller({
  path: 'books',
  version: '1',
})
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  // GET /v1/books
  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException(
        'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป',
      );
    }

    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > MAX_LIMIT
    ) {
      throw new BadRequestException(
        `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
      );
    }

    return this.booksService.findAll(
      category,
      pageNumber,
      limitNumber,
    );
  }

  // GET /v1/books/search
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }

    return { data: this.booksService.search(q.trim()) };
  }

  // GET /v1/books/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  // POST /v1/books
  @Post()
  create(@Body() dto: CreateBookDto) {
    this.validateCreate(dto);
    return this.booksService.create(dto);
  }

  // PATCH /v1/books/:id
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
  ) {
    this.validateUpdate(dto);
    return this.booksService.update(id, dto);
  }

  // DELETE /v1/books/:id
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.booksService.remove(id);
  }

  private validateCreate(dto: CreateBookDto): void {
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('ข้อมูลที่ส่งมาไม่ถูกต้อง');
    }

    const requiredFields: (keyof CreateBookDto)[] = [
      'title',
      'author',
      'category',
      'price',
      'year',
    ];

    for (const field of requiredFields) {
      if (dto[field] === undefined || dto[field] === null) {
        throw new BadRequestException(`ต้องระบุเขตข้อมูล ${field}`);
      }
    }

    this.validateTypes(dto);
  }

  private validateUpdate(dto: UpdateBookDto): void {
    if (!dto || typeof dto !== 'object' || Array.isArray(dto)) {
      throw new BadRequestException('ข้อมูลที่ส่งมาไม่ถูกต้อง');
    }

    const allowedFields = new Set(['title', 'author', 'category', 'price', 'year']);
    const fields = Object.keys(dto);

    if (fields.every((field) => !allowedFields.has(field))) {
      throw new BadRequestException('ต้องส่งเขตข้อมูลอย่างน้อยหนึ่งรายการ');
    }

    for (const field of fields) {
      if (!allowedFields.has(field)) {
        throw new BadRequestException(`ไม่อนุญาตให้แก้ไขเขตข้อมูล ${field}`);
      }
    }

    this.validateTypes(dto);
  }

  private validateTypes(dto: CreateBookDto | UpdateBookDto): void {
    for (const field of ['title', 'author', 'category'] as const) {
      if (
        dto[field] !== undefined &&
        (typeof dto[field] !== 'string' || dto[field].trim() === '')
      ) {
        throw new BadRequestException(`${field} ต้องเป็นข้อความที่ไม่ว่าง`);
      }
    }

    if (
      dto.price !== undefined &&
      (!Number.isInteger(dto.price) || dto.price < 0)
    ) {
      throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    }

    if (
      dto.year !== undefined &&
      (!Number.isInteger(dto.year) || dto.year < 1)
    ) {
      throw new BadRequestException('year ต้องเป็นจำนวนเต็ม');
    }
  }
}
