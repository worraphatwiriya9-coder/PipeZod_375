import { IsIn, IsInt, IsString, Length, Max, Min } from 'class-validator';

export class CreateMenuDto {
  @IsString()
  @Length(1, 120)
  name: string;

  @IsString()
  @Length(1, 60)
  shop: string;

  @IsIn(['rice', 'noodle', 'drink', 'dessert'])
  category: 'rice' | 'noodle' | 'drink' | 'dessert';

  @IsInt()
  @Min(10)
  @Max(500)
  price: number;

  @IsInt()
  @Min(0)
  @Max(5)
  spicyLevel: number;
}
