import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { RegulationUpdate } from '@/data/regulation-updates';
import { REGULATION_CHANNEL_ID } from '@/lib/regulation-notices';
import { syncRegulationNotifications } from '@/services/regulation-notifications';

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

const mocked = Notifications as unknown as {
  setNotificationHandler: jest.Mock;
  setNotificationChannelAsync: jest.Mock;
  getPermissionsAsync: jest.Mock;
  requestPermissionsAsync: jest.Mock;
  getAllScheduledNotificationsAsync: jest.Mock;
  cancelScheduledNotificationAsync: jest.Mock;
  scheduleNotificationAsync: jest.Mock;
};
const platform = Platform as unknown as { OS: string };

const futureUpdate: RegulationUpdate = {
  id: 'future',
  title: 'Nghị định 999/2027/NĐ-CP',
  effectiveDate: '2027-01-01',
  summary: 'Quy định mới cần nhắc.',
  sourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=1',
};
const pastUpdate: RegulationUpdate = { ...futureUpdate, id: 'past', effectiveDate: '2025-01-01' };
const now = new Date('2026-12-31T00:00:00+07:00');

describe('syncRegulationNotifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    platform.OS = 'ios';
    mocked.getPermissionsAsync.mockResolvedValue({ granted: true });
    mocked.requestPermissionsAsync.mockResolvedValue({ granted: true });
    mocked.getAllScheduledNotificationsAsync.mockResolvedValue([]);
    mocked.cancelScheduledNotificationAsync.mockResolvedValue(undefined);
    mocked.scheduleNotificationAsync.mockResolvedValue('scheduled-id');
    mocked.setNotificationChannelAsync.mockResolvedValue(null);
  });

  it('bỏ qua trên web, không đụng tới thông báo hệ thống', async () => {
    platform.OS = 'web';

    await expect(syncRegulationNotifications([futureUpdate], now)).resolves.toBe(0);
    expect(mocked.getAllScheduledNotificationsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('hủy lịch cũ và không xin quyền khi không có quy định sắp hiệu lực', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValue([
      { identifier: 'regulation-old' },
      { identifier: 'other-notification' },
    ]);

    await expect(syncRegulationNotifications([pastUpdate], now)).resolves.toBe(0);
    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith('regulation-old');
    expect(mocked.getPermissionsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('hẹn thông báo đúng ngày hiệu lực khi đã có quyền', async () => {
    await expect(syncRegulationNotifications([futureUpdate], now)).resolves.toBe(1);
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'regulation-future',
      content: {
        title: 'Quy định mới có hiệu lực hôm nay',
        body: 'Nghị định 999/2027/NĐ-CP: Quy định mới cần nhắc.',
      },
      trigger: {
        type: 'date',
        date: new Date('2027-01-01T01:00:00.000Z'),
      },
    });
  });

  it('xin quyền khi chưa có và không hẹn nếu người dùng từ chối', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ granted: false });
    mocked.requestPermissionsAsync.mockResolvedValue({ granted: false });

    await expect(syncRegulationNotifications([futureUpdate], now)).resolves.toBe(0);
    expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('xin quyền xong thì hẹn thông báo', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ granted: false });

    await expect(syncRegulationNotifications([futureUpdate], now)).resolves.toBe(1);
    expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  });

  it('trên Android tạo kênh trước khi xin quyền và gắn channelId', async () => {
    platform.OS = 'android';

    await expect(syncRegulationNotifications([futureUpdate], now)).resolves.toBe(1);
    expect(mocked.setNotificationChannelAsync).toHaveBeenCalledWith(REGULATION_CHANNEL_ID, {
      name: 'Quy định mới',
      importance: 3,
    });
    expect(mocked.setNotificationChannelAsync.mock.invocationCallOrder[0]).toBeLessThan(
      mocked.getPermissionsAsync.mock.invocationCallOrder[0],
    );
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: expect.objectContaining({ channelId: REGULATION_CHANNEL_ID }),
      }),
    );
  });
});
