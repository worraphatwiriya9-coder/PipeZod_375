
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import type {
  CreateEquipmentInput,
  UpdateEquipmentInput,
} from './equipment.schema.js';

import { createEquipmentSchema } from './equipment.schema.js';
import { Equipment } from './equipments.entity.js';

@Injectable()
export class EquipmentsService {
  private readonly items: Equipment[] = [
    {
      id: 1,
      name: 'Canon EOS Camera',
      category: 'camera',
      status: 'available',
      pricePerDay: 500,
      year: 2565,
    },
    {
      id: 2,
      name: 'Dell Laptop',
      category: 'laptop',
      status: 'borrowed',
      pricePerDay: 300,
      year: 2566,
    },
    {
      id: 3,
      name: 'Temperature Sensor',
      category: 'sensor',
      status: 'available',
      pricePerDay: 100,
      year: 2564,
    },
    {
      id: 4,
      name: 'Epson Projector',
      category: 'projector',
      status: 'repair',
      pricePerDay: 0,
      year: 2563,
    },
  ];

  findAll(category?: string, page = 1, limit = 10) {
    const filtered = category
      ? this.items.filter((item) => item.category === category)
      : this.items;

    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return {
      data,
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(q = '') {
    const keyword = q.toLocaleLowerCase();

    return {
      data: this.items.filter((item) =>
        item.name.toLocaleLowerCase().includes(keyword),
      ),
    };
  }

  findOne(id: number) {
    const item = this.getById(id);
    return { data: item };
  }

  create(dto: CreateEquipmentInput) {
    const item: Equipment = {
      id: this.nextId(),
      ...dto,
    };

    this.items.push(item);

    return { data: item };
  }

  update(id: number, dto: UpdateEquipmentInput) {
    const item = this.getById(id);

    const { id: currentId, ...currentData } = item;

    // ตรวจสอบความสัมพันธ์ของข้อมูลหลังรวมข้อมูลเดิมกับข้อมูลใหม่
    const result = createEquipmentSchema.safeParse({
      ...currentData,
      ...dto,
    });

    if (!result.success) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.') || '_root',
          message: issue.message,
        })),
      });
    }

    Object.assign(item, result.data);

    return { data: item };
  }

  remove(id: number) {
    const item = this.getById(id);
    this.items.splice(this.items.indexOf(item), 1);
  }

  private getById(id: number) {
    const item = this.items.find(
      (equipment) => equipment.id === id,
    );

    if (!item) {
      throw new NotFoundException(
        `ไม่พบอุปกรณ์รหัส ${id}`,
      );
    }

    return item;
  }

  private nextId() {
    return this.items.length
      ? Math.max(...this.items.map((item) => item.id)) + 1
      : 1;
  }
}
