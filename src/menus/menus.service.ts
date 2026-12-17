import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';
import { Menu } from './menus.entity.js';

@Injectable()
export class MenusService {
  private readonly items: Menu[] = [
    { id: 1, name: 'ข้าวกะเพราไก่', shop: 'ร้านป้าสม', category: 'rice', price: 50, spicyLevel: 3 },
    { id: 2, name: 'ก๋วยเตี๋ยวหมู', shop: 'ก๋วยเตี๋ยวลุงชัย', category: 'noodle', price: 55, spicyLevel: 1 },
    { id: 3, name: 'ชาเย็น', shop: 'ร้านเครื่องดื่มสดชื่น', category: 'drink', price: 35, spicyLevel: 0 },
    { id: 4, name: 'บัวลอย', shop: 'ขนมหวานแม่จันทร์', category: 'dessert', price: 40, spicyLevel: 0 },
  ];

  findAll(shop?: string, maxPrice?: number) {
    let result = [...this.items];
    if (shop !== undefined) {
      const shopName = shop.toLocaleLowerCase();
      result = result.filter((item) => item.shop.toLocaleLowerCase() === shopName);
    }
    if (maxPrice !== undefined) result = result.filter((item) => item.price <= maxPrice);
    return { data: result };
  }

  search(q = '') {
    const keyword = q.toLocaleLowerCase();
    return {
      data: this.items.filter((item) =>
        item.name.toLocaleLowerCase().includes(keyword) ||
        item.shop.toLocaleLowerCase().includes(keyword),
      ),
    };
  }

  findOne(id: number) {
    return { data: this.getById(id) };
  }

  create(dto: CreateMenuDto) {
    const item: Menu = { id: this.nextId(), ...dto };
    this.items.push(item);
    return { data: item };
  }

  update(id: number, dto: UpdateMenuDto) {
    const item = this.getById(id);
    Object.assign(item, dto);
    return { data: item };
  }

  remove(id: number) {
    const item = this.getById(id);
    this.items.splice(this.items.indexOf(item), 1);
  }

  private getById(id: number) {
    const item = this.items.find((menu) => menu.id === id);
    if (!item) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    return item;
  }

  private nextId() {
    return this.items.length ? Math.max(...this.items.map((item) => item.id)) + 1 : 1;
  }
}
