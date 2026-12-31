import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const appConfig = JSON.parse(readFileSync(path.join(root, 'app.json'), 'utf8')) as {
  expo?: {
    version?: unknown;
    android?: {
      allowBackup?: unknown;
      blockedPermissions?: unknown;
    };
    plugins?: unknown[];
  };
};
const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  version?: unknown;
};
const privacy = readFileSync(path.join(root, 'src/app/privacy.tsx'), 'utf8');
const info = readFileSync(path.join(root, 'src/app/(tabs)/info.tsx'), 'utf8');

describe('Android privacy config', () => {
  it('disables Android Auto Backup so local lookup data stays on device', () => {
    expect(appConfig.expo?.android?.allowBackup).toBe(false);
    expect(privacy).toContain(
      'dữ liệu này chỉ nằm trên máy bạn và bị xoá khi bạn xoá dữ liệu ứng dụng',
    );
  });

  it('blocks unused Android storage and overlay permissions', () => {
    const blocked = appConfig.expo?.android?.blockedPermissions;
    expect(Array.isArray(blocked) ? blocked : []).toEqual(
      expect.arrayContaining([
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ]),
    );
  });

  it('registers expo-notifications for local reminders only', () => {
    const plugins = Array.isArray(appConfig.expo?.plugins) ? appConfig.expo.plugins : [];
    const notificationsPlugin = plugins.find(
      (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-notifications',
    );
    expect(notificationsPlugin).toEqual([
      'expo-notifications',
      expect.objectContaining({ enableRemoteNotifications: false }),
    ]);
  });

  it('keeps app, package and info screen versions in sync', () => {
    const version = appConfig.expo?.version;
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(packageJson.version).toBe(version);
    expect(info).toContain(`Phiên bản ${String(version)} · Miễn phí`);
  });
});
