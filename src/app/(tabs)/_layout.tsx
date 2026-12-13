import { Tabs } from 'expo-router';

import { BottomNav } from '@/components/bottom-nav';

/**
 * Ba tab chính dùng Tabs navigator để mỗi tab được giữ nguyên khi chuyển qua
 * lại (không mất dữ liệu đang nhập, không đẩy thêm màn hình vào stack).
 */
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'none' }} tabBar={() => <BottomNav />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="fines" />
      <Tabs.Screen name="info" />
    </Tabs>
  );
}
