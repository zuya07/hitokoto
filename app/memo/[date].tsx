import { useLocalSearchParams, router } from 'expo-router';
import { View, TextInput, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useMemo } from '@/hooks/useMemos';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useEffect } from 'react';

const MAX_LENGTH = 140;

function formatDisplayDate(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[date.getDay()];
  return `${year}年${month}月${day}日（${weekday}）`;
}

export default function MemoScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { content, updateContent, loading, saving, forceSync } = useMemo(date || '');
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  useEffect(() => {
    return () => {
      forceSync();
    };
  }, [forceSync]);

  if (!date) {
    return null;
  }

  const remainingChars = MAX_LENGTH - content.length;
  const isOverLimit = remainingChars < 0;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.header}>
        <Text style={[styles.dateText, { color: colors.text }]}>
          {formatDisplayDate(date)}
        </Text>
        <View style={styles.statusContainer}>
          {saving && (
            <Text style={[styles.savingText, { color: colors.icon }]}>
              保存中...
            </Text>
          )}
          <Text
            style={[
              styles.charCount,
              { color: isOverLimit ? '#e53935' : colors.icon },
            ]}
          >
            {content.length} / {MAX_LENGTH}
          </Text>
        </View>
      </View>

      <View style={styles.inputContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.icon }]}>
              読み込み中...
            </Text>
          </View>
        ) : (
          <TextInput
            style={[
              styles.textInput,
              {
                color: colors.text,
                backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#f5f5f5',
              },
            ]}
            value={content}
            onChangeText={updateContent}
            placeholder="今日の一言を書いてみよう..."
            placeholderTextColor={colors.icon}
            multiline
            maxLength={MAX_LENGTH + 10}
            textAlignVertical="top"
            autoFocus
          />
        )}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.hintText, { color: colors.icon }]}>
          自動保存されます
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  dateText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savingText: {
    fontSize: 12,
  },
  charCount: {
    fontSize: 12,
    marginLeft: 'auto',
  },
  inputContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    lineHeight: 28,
    padding: 16,
    borderRadius: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  hintText: {
    fontSize: 12,
  },
});
