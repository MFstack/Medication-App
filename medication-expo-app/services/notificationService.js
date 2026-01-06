import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure how notifications are displayed when app is foregrounded
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true, // Deprecated but keeping for backwards compatibility
        shouldShowBanner: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export const NotificationService = {
    async requestPermissions() {
        if (!Device.isDevice) {
            console.log('Notifications only work on physical devices');
            return false;
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            alert('Please enable notifications to receive medication reminders!');
            return false;
        }

        // Configure notification channel for Android
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('medication-reminders', {
                name: 'Medication Reminders',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                sound: 'default',
                enableVibrate: true,
            });
        }

        return true;
    },

    async scheduleMedicationNotifications(medication) {
        try {
            // Cancel existing notifications for this medication
            await this.cancelMedicationNotifications(medication.id);

            // Parse schedule time (format: "HH:MM")
            const [hours, minutes] = medication.scheduleTime.split(':').map(Number);

            // Calculate warning time (5 minutes before)
            let warningHours = hours;
            let warningMinutes = minutes - 5;

            if (warningMinutes < 0) {
                warningMinutes += 60;
                warningHours -= 1;
                if (warningHours < 0) warningHours = 23; // Handle midnight wrap-around
            }

            // Schedule main notification
            await Notifications.scheduleNotificationAsync({
                identifier: `med-${medication.id}-main`,
                content: {
                    title: `Take Now: ${medication.name}`,
                    body: `It's time to take your ${medication.dosage} now!`,
                    sound: 'default',
                    vibrate: [0, 500, 200, 500],
                    data: { medicationId: medication.id, type: 'main' },
                },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
                    channelId: 'medication-reminders',
                    hour: hours,
                    minute: minutes,
                    seconds: 0,
                    repeats: true,
                },
            });

            // Schedule 5-minute warning notification
            await Notifications.scheduleNotificationAsync({
                identifier: `med-${medication.id}-warning`,
                content: {
                    title: `Upcoming: ${medication.name}`,
                    body: `Time to take your ${medication.dosage} in 5 minutes!`,
                    sound: 'default',
                    vibrate: [0, 250, 250, 250],
                    data: { medicationId: medication.id, type: 'warning' },
                },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
                    channelId: 'medication-reminders',
                    hour: warningHours,
                    minute: warningMinutes,
                    seconds: 0,
                    repeats: true,
                },
            });

            console.log(`Scheduled notifications for ${medication.name} at ${medication.scheduleTime} (Warning at ${warningHours}:${warningMinutes})`);
        } catch (error) {
            console.error('Error scheduling notifications:', error);
        }
    },

    async cancelMedicationNotifications(medicationId) {
        try {
            await Notifications.cancelScheduledNotificationAsync(`med-${medicationId}-warning`);
            await Notifications.cancelScheduledNotificationAsync(`med-${medicationId}-main`);
        } catch (error) {
            console.error('Error canceling notifications:', error);
        }
    },

    async sendTestNotification() {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Test Notification',
                body: 'This is how your medication reminders will look!',
                sound: 'default',
                vibrate: [200],
            },
            trigger: null, // Show immediately
        });
    },
};
