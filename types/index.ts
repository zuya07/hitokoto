export interface Memo {
  id: number;
  date: string; // YYYY-MM-DD形式
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DayInfo {
  date: Date;
  dateString: string; // YYYY-MM-DD形式
  isCurrentMonth: boolean;
  isToday: boolean;
  hasMemo: boolean;
}
