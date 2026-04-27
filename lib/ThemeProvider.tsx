import React from 'react'
import { View } from 'react-native'
import { useColorScheme } from 'nativewind'

export function NativeWindThemeRoot({ children }: { children: React.ReactNode }) {
  const { colorScheme } = useColorScheme()
  return (
    <View className={`flex-1 ${colorScheme === 'dark' ? 'dark' : ''}`}>
      {children}
    </View>
  )
}