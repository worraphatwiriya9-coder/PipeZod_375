import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { Booking } from './bookings.entity.js';

@Injectable()
export class BookingsService {
  private readonly items: Booking[] = [
    { id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-12-11', startHour: 9, hours: 2 },
    { id: 2, room: 'R302', bookedBy: 'สุดา แสงทอง', date: '2026-12-11', startHour: 13, hours: 1 },
    { id: 3, room: 'R401', bookedBy: 'อนันต์ นักศึกษา', date: '2026-12-12', startHour: 10, hours: 3 },
    { id: 4, room: 'R402', bookedBy: 'มาลี ใจเย็น', date: '2026-12-13', startHour: 15, hours: 2 },
  ];

  findAll(room?: string, date?: string) {
    let result = [...this.items];
    if (room !== undefined) result = result.filter((item) => item.room === room);
    if (date !== undefined) result = result.filter((item) => item.date === date);
    return { data: result };
  }

  search(q = '') {
    const keyword = q.toLocaleLowerCase();
    return { data: this.items.filter((item) => item.bookedBy.toLocaleLowerCase().includes(keyword)) };
  }

  findOne(id: number) {
    return { data: this.getById(id) };
  }

  create(dto: CreateBookingDto) {
    this.validateCalendarDate(dto.date);
    const item: Booking = { id: this.nextId(), ...dto };
    this.items.push(item);
    return { data: item };
  }

  update(id: number, dto: UpdateBookingDto) {
    const item = this.getById(id);
    if (dto.date !== undefined) this.validateCalendarDate(dto.date);
    Object.assign(item, dto);
    return { data: item };
  }

  remove(id: number) {
    const item = this.getById(id);
    this.items.splice(this.items.indexOf(item), 1);
  }

  private getById(id: number) {
    const item = this.items.find((booking) => booking.id === id);
    if (!item) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return item;
  }

  private validateCalendarDate(value: string) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new BadRequestException('date ไม่ใช่วันที่ที่ถูกต้อง');
    }
  }

  private nextId() {
    return this.items.length ? Math.max(...this.items.map((item) => item.id)) + 1 : 1;
  }
}
