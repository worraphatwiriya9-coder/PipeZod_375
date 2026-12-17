
import { z } from 'zod';

export const equipmentCategorySchema = z.enum([
  'camera',
  'laptop',
  'sensor',
  'projector',
]);

export const equipmentStatusSchema = z.enum([
  'available',
  'borrowed',
  'repair',
]);

const equipmentFields = {
  name: z.string().trim().min(1).max(120),
  category: equipmentCategorySchema,
  status: equipmentStatusSchema,
  pricePerDay: z.number().int().min(0).max(5000),
  year: z.number().int().min(2550).max(2569),
};

// POST Schema
export const createEquipmentSchema = z
  .object(equipmentFields)
  .strict()
  .refine(
    (data) =>
      data.status !== 'repair' || data.pricePerDay === 0,
    {
      message: 'อุปกรณ์ที่กำลังซ่อมต้องมี pricePerDay เท่ากับ 0',
      path: ['pricePerDay'],
    },
  );

// PATCH Schema
export const updateEquipmentSchema = z
  .object(equipmentFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องส่งข้อมูลอย่างน้อยหนึ่งรายการ',
  })
  .refine(
    (data) =>
      data.status !== 'repair' ||
      data.pricePerDay === 0,
    {
      message: 'อุปกรณ์ที่กำลังซ่อมต้องมี pricePerDay เท่ากับ 0',
      path: ['pricePerDay'],
    },
  );

// GET Query Schema
const queryNumber = (
  defaultValue: string,
  min: number,
  max?: number,
) =>
  z.preprocess(
    (value) => value === undefined ? defaultValue : value,
    z
      .string()
      .regex(/^\d+$/, 'ต้องเป็นตัวเลขจำนวนเต็ม')
      .transform(Number)
      .pipe(
        z.number().int().min(min).max(max ?? Number.MAX_SAFE_INTEGER),
      ),
  );

export const equipmentQuerySchema = z.object({
  category: equipmentCategorySchema.optional(),
  page: queryNumber('1', 1),
  limit: queryNumber('10', 1, 50),
}).strict();

// Search Query Schema
export const equipmentSearchSchema = z.object({
  q: z.string().trim().min(1).optional().transform(
    (value) => value ?? '',
  ),
}).strict();

// TypeScript Types
export type CreateEquipmentInput =
  z.infer<typeof createEquipmentSchema>;

export type UpdateEquipmentInput =
  z.infer<typeof updateEquipmentSchema>;

export type EquipmentQuery =
  z.infer<typeof equipmentQuerySchema>;

export type EquipmentSearchQuery =
  z.infer<typeof equipmentSearchSchema>;
