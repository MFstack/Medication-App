# My Meds - Medication Organizer

A React Native Expo app to help manage medication schedules with reminders and notifications.

## Getting Started

### Prerequisites
- Node.js installed
- Expo Go app on your phone (iOS or Android)

### Running the App

1. **Start the development server:**
   ```bash
   cd medication-expo-app
   npx expo start
   ```

2. **Open on your phone:**
   - Make sure your phone and computer are on the same WiFi network
   - Open Expo Go on your phone
   - Scan the QR code displayed in the terminal:
     - **iOS**: Use the Camera app to scan
     - **Android**: Use the QR scanner in the Expo Go app

3. **Grant permissions:**
   - The app will request notification permissions
   - Camera permissions will be requested when you try to scan a medication label

## Features

- ✅ Add, edit, and delete medications
- ✅ Schedule medication times with reminders
- ✅ Track medication supply and low stock alerts
- ✅ Large, accessible UI for elderly users
- ✅ Camera integration for scanning labels (limited in Expo Go)
- ✅ Automatic notification scheduling

## Notes

- OCR (text recognition from photos) requires additional setup and may not work in Expo Go
- Notifications are scheduled when medications are added and will repeat daily
- All data is stored locally on your device using AsyncStorage
