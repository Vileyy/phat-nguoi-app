import type * as ExpoNotifications from 'expo-notifications';
import { Platform } from 'react-native';

import { REGULATION_UPDATES, type RegulationUpdate } from '@/data/regulation-updates';
import {
  REGULATION_CHANNEL_ID,
  REGULATION_NOTIFICATION_PREFIX,
  getUpcomingRegulationReminders,
} from '@/lib/regulation-notices';

type NotificationsModule = typeof ExpoNotifications;

let notificationsModule: NotificationsModule | null = null;
let notificationHandlerReady = false;

// Nạp động để web không kéo module thông báo native vào bundle/SSR.
async function loadNotifications(): Promise<NotificationsModule> {
  if (!notificationsModule) {
    notificationsModule = await import('expo-notifications');
  }
  return notificationsModule;
}

function configureForegroundPresentation(Notifications: NotificationsModule): void {
  if (notificationHandlerReady) {
    return;
  }
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  notificationHandlerReady = true;
}

async function ensureAndroidChannel(Notifications: NotificationsModule): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(REGULATION_CHANNEL_ID, {
    name: 'Quy định mới',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/**
 * Đồng bộ lịch nhắc quy định mới trên máy: hủy lịch cũ rồi hẹn lại các quy định sắp có hiệu lực.
 * Chỉ hỏi quyền khi thực sự có lịch cần hẹn; web không hỗ trợ nên bỏ qua.
 */
export async function syncRegulationNotifications(
  updates: readonly RegulationUpdate[] = REGULATION_UPDATES,
  now: Date = new Date(),
): Promise<number> {
  if (Platform.OS === 'web') {
    return 0;
  }

  const Notifications = await loadNotifications();
  configureForegroundPresentation(Notifications);
  const existing = (await Notifications.getAllScheduledNotificationsAsync()).filter((request) =>
    request.identifier.startsWith(REGULATION_NOTIFICATION_PREFIX),
  );
  for (const request of existing) {
    await Notifications.cancelScheduledNotificationAsync(request.identifier);
  }

  const reminders = getUpcomingRegulationReminders(updates, now);
  if (reminders.length === 0) {
    return 0;
  }

  await ensureAndroidChannel(Notifications);
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) {
    ({ granted } = await Notifications.requestPermissionsAsync());
  }
  if (!granted) {
    return 0;
  }

  for (const reminder of reminders) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.identifier,
      content: { title: reminder.title, body: reminder.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.triggerDate,
        ...(Platform.OS === 'android' ? { channelId: REGULATION_CHANNEL_ID } : {}),
      },
    });
  }
  return reminders.length;
}
