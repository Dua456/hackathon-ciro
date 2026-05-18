import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Set up default foreground behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const setupPushNotifications = async () => {
  if (Platform.OS === 'web') return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Failed to obtain EOC Push Alerts credentials.');
    return null;
  }

  // Create standard Android channel for critical alarms
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('critical-alarms', {
      name: 'EOC Critical Bulletins',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#ff3333',
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  return token;
};

// Dispatch a local mock push notification
export const triggerLocalPush = async (title, body, severity = 'high') => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `🚨 ${title}`,
      body,
      data: { severity },
      sound: true,
      priority: Notifications.AndroidNotificationPriority.MAX
    },
    trigger: null, // show immediately
  });
};
