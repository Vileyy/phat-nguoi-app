import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useSyncExternalStore, type ComponentProps } from 'react';
import { View } from 'react-native';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];
type MaterialName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type IconProps = {
  size?: number;
  color: string;
};

const subscribe = () => () => {};
const isReadyOnClient = () => true;
/** Lúc render trên server luôn trả false để HTML và lần render đầu của client khớp nhau. */
const isReadyOnServer = () => false;

/**
 * `@expo/vector-icons` chỉ vẽ glyph sau khi font tải xong, nên HTML render trên
 * server luôn trống. Trên web, nếu font kịp tải trước khi hydrate thì React báo
 * lỗi hydration và dựng lại cả cây. Hai component dưới đây giữ đúng kích thước
 * chỗ trống cho tới khi hydrate xong, sau đó mới vẽ icon.
 */
function useIconReady(): boolean {
  return useSyncExternalStore(subscribe, isReadyOnClient, isReadyOnServer);
}

export function Ionicon({ name, size = 24, color }: IconProps & { name: IoniconsName }) {
  const ready = useIconReady();

  if (!ready) {
    return <View style={{ width: size, height: size }} />;
  }

  return <Ionicons name={name} size={size} color={color} />;
}

export function MaterialIcon({ name, size = 24, color }: IconProps & { name: MaterialName }) {
  const ready = useIconReady();

  if (!ready) {
    return <View style={{ width: size, height: size }} />;
  }

  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

export type { IoniconsName, MaterialName };
