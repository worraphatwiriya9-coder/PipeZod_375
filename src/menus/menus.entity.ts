export type MenuCategory = 'rice' | 'noodle' | 'drink' | 'dessert';

export class Menu {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}
