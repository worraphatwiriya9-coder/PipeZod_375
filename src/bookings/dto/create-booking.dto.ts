import { IsIn, IsInt, IsString, Length, Matches, Max, Min } from 'class-validator';

export class CreateBookingDto {
  @IsIn(['R301', 'R302', 'R401', 'R402'])
  room: 'R301' | 'R302' | 'R401' | 'R402';

  @IsString()
  @Length(1, 80)
  bookedBy: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD' })
  date: string;

  @IsInt()
  @Min(8)
  @Max(18)
  startHour: number;

  @IsInt()
  @Min(1)
  @Max(4)
  hours: number;
}
