
export type EquipmentCategory =
  | 'camera'
  | 'laptop'
  | 'sensor'
  | 'projector';

export type EquipmentStatus =
  | 'available'
  | 'borrowed'
  | 'repair';

export class Equipment {
  id: number;
  name: string;
  category: EquipmentCategory;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}
