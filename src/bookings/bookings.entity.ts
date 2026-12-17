export type MeetingRoom = 'R301' | 'R302' | 'R401' | 'R402';

export class Booking {
  id: number;
  room: MeetingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}
