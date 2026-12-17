import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Books API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / returns Hello World', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /v1/books supports pagination', () => {
    return request(app.getHttpServer())
      .get('/v1/books?page=1&limit=3')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(3);
        expect(body.meta).toEqual({
          page: 1,
          limit: 3,
          total: 10,
          totalPages: 4,
        });
      });
  });

  it('GET /v1/books/search searches without case sensitivity', () => {
    return request(app.getHttpServer())
      .get('/v1/books/search?q=ฐานข้อมูล')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.map((book: { id: number }) => book.id)).toEqual([4, 10]);
      });
  });

  it('POST /v1/books creates a book', () => {
    return request(app.getHttpServer())
      .post('/v1/books')
      .send({
        title: 'วิศวกรรมซอฟต์แวร์',
        author: 'สิรินทร์ ใจงาม',
        category: 'programming',
        price: 440,
        year: 2567,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.id).toBe(11);
        expect(body.title).toBe('วิศวกรรมซอฟต์แวร์');
      });
  });

  it('PATCH /v1/books/3 updates only provided fields', () => {
    return request(app.getHttpServer())
      .patch('/v1/books/3')
      .send({ price: 350 })
      .expect(200)
      .expect(({ body }) => {
        expect(body.id).toBe(3);
        expect(body.price).toBe(350);
        expect(body.title).toBe('โครงสร้างข้อมูลและอัลกอริทึม');
      });
  });

  it('DELETE /v1/books/11 returns 204', async () => {
    await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        title: 'วิศวกรรมซอฟต์แวร์',
        author: 'สิรินทร์ ใจงาม',
        category: 'programming',
        price: 440,
        year: 2567,
      })
      .expect(201);

    await request(app.getHttpServer())
      .delete('/v1/books/11')
      .expect(204);
  });

  it('returns 400 for invalid pagination', () => {
    return request(app.getHttpServer())
      .get('/v1/books?page=0')
      .expect(400)
      .expect(({ body }) => {
        expect(body.statusCode).toBe(400);
        expect(body.message).toBe('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
      });
  });

  it('returns 404 for an unknown book', () => {
    return request(app.getHttpServer())
      .get('/v1/books/99')
      .expect(404)
      .expect(({ body }) => {
        expect(body.statusCode).toBe(404);
        expect(body.message).toContain('ไม่พบหนังสือรหัส 99');
      });
  });

  it('returns 400 when numeric route id is invalid', () => {
    return request(app.getHttpServer())
      .get('/v1/books/abc')
      .expect(400);
  });

  it('returns 400 when search keyword is missing', () => {
    return request(app.getHttpServer())
      .get('/v1/books/search')
      .expect(400);
  });

  it('returns 400 when create body is missing fields', () => {
    return request(app.getHttpServer())
      .post('/v1/books')
      .send({ title: 'ข้อมูลไม่ครบ', author: 'ผู้ทดสอบ' })
      .expect(400);
  });
});
