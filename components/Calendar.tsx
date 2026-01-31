import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DayInfo } from '@/types';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface CalendarProps {
  year: number;
  month: number;
  datesWithMemos: Set<string>;
  onDatePress: (dateString: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateCalendarDays(year: number, month: number): DayInfo[] {
  const days: DayInfo[] = [];
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const today = new Date();
  const todayString = formatDateString(today);

  // 前月の日を埋める
  const startDayOfWeek = firstDay.getDay();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, -i);
    days.push({
      date,
      dateString: formatDateString(date),
      isCurrentMonth: false,
      isToday: false,
      hasMemo: false,
    });
  }

  // 当月の日
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month - 1, d);
    const dateString = formatDateString(date);
    days.push({
      date,
      dateString,
      isCurrentMonth: true,
      isToday: dateString === todayString,
      hasMemo: false,
    });
  }

  // 次月の日を埋める（6週分にする）
  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    const date = new Date(year, month, i);
    days.push({
      date,
      dateString: formatDateString(date),
      isCurrentMonth: false,
      isToday: false,
      hasMemo: false,
    });
  }

  return days;
}

export function Calendar({
  year,
  month,
  datesWithMemos,
  onDatePress,
  onPrevMonth,
  onNextMonth,
}: CalendarProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const days = generateCalendarDays(year, month);

  return (
    <View style={styles.container}>
      {/* ヘッダー（年月・前後ボタン） */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onPrevMonth} style={styles.navButton}>
          <Text style={[styles.navButtonText, { color: colors.tint }]}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {year}年 {month}月
        </Text>
        <TouchableOpacity onPress={onNextMonth} style={styles.navButton}>
          <Text style={[styles.navButtonText, { color: colors.tint }]}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      {/* 曜日ヘッダー */}
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((day, index) => (
          <View key={day} style={styles.weekdayCell}>
            <Text
              style={[
                styles.weekdayText,
                { color: index === 0 ? '#e53935' : index === 6 ? '#1e88e5' : colors.text },
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* カレンダー本体 */}
      <View style={styles.daysContainer}>
        {days.map((day, index) => {
          const hasMemo = datesWithMemos.has(day.dateString);
          const dayOfWeek = index % 7;
          const isSunday = dayOfWeek === 0;
          const isSaturday = dayOfWeek === 6;

          return (
            <TouchableOpacity
              key={day.dateString + index}
              style={[
                styles.dayCell,
                day.isToday && { backgroundColor: colors.tint },
              ]}
              onPress={() => onDatePress(day.dateString)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayText,
                  {
                    color: day.isToday
                      ? '#fff'
                      : !day.isCurrentMonth
                      ? colors.icon
                      : isSunday
                      ? '#e53935'
                      : isSaturday
                      ? '#1e88e5'
                      : colors.text,
                  },
                  !day.isCurrentMonth && styles.otherMonthText,
                ]}
              >
                {day.date.getDate()}
              </Text>
              {hasMemo && (
                <View
                  style={[
                    styles.memoIndicator,
                    { backgroundColor: day.isToday ? '#fff' : colors.tint },
                  ]}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  navButton: {
    padding: 8,
  },
  navButtonText: {
    fontSize: 24,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '400',
  },
  otherMonthText: {
    opacity: 0.4,
  },
  memoIndicator: {
    position: 'absolute',
    bottom: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
