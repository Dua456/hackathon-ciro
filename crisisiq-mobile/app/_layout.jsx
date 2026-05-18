import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { paperTheme } from '../constants/theme';
import { setupPushNotifications } from '../services/notifications';
import { socketService } from '../services/websocket';

export default function RootLayout() {
  useEffect(() => {
    // 1. Initialize Push notifications permissions channel
    setupPushNotifications().then(token => {
      if (token) console.log('EOC Mobile Push alert token established:', token);
    });

    // 2. Open EOC live WS link
    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <View style={styles.container}>
          <StatusBar style="light" />
          <Slot />
        </View>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a'
  }
});
