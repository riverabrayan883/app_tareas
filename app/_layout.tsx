// app/_layout.tsx
import '@/global.css';
import 'react-native-get-random-values';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { makePersistedAdapter } from '@livestore/adapter-expo';
import { LiveStoreProvider } from '@livestore/react';
import { unstable_batchedUpdates as batchUpdates, View, Text, Button } from 'react-native';
import { useColorScheme } from 'nativewind';
import { useState } from 'react';
import { PortalHost } from '@rn-primitives/portal';

import { schema } from '@/livestore';
import { NativeWindThemeRoot } from '@/lib/ThemeProvider';

export { ErrorBoundary } from 'expo-router';

const adapter = makePersistedAdapter();

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const [, rerender] = useState({});

  return (
    <SafeAreaProvider>
      <NativeWindThemeRoot>
        <LiveStoreProvider
          schema={schema}
          adapter={adapter}
          storeId="tasks-v1"
          batchUpdates={batchUpdates}
          renderError={(error: any) => (
            <View className="bg-bg dark:bg-bg flex-1 items-center justify-center p-8">
              <Text className="text-danger dark:text-danger mb-2 text-lg font-bold">
                Store Error
              </Text>
              <Text className="text-dim dark:text-dim text-center text-sm">
                {error?.toString()}
              </Text>
            </View>
          )}
          renderShutdown={() => (
            <View className="bg-bg dark:bg-bg flex-1 items-center justify-center">
              <Text className="text-ink dark:text-ink mb-4 text-base">LiveStore shut down</Text>
              <Button title="Reload" onPress={() => rerender({})} />
            </View>
          )}
          renderLoading={({ stage }) => (
            <View className="bg-bg dark:bg-bg flex-1 items-center justify-center">
              <Text className="text-dim dark:text-dim text-sm">Loading... ({stage})</Text>
            </View>
          )}>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
              animation: 'slide_from_right',
            }}
          />
          <PortalHost />
        </LiveStoreProvider>
      </NativeWindThemeRoot>
    </SafeAreaProvider>
  );
}
