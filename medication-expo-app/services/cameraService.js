import * as ImagePicker from 'expo-image-picker';

export const CameraService = {
    async takePicture() {
        try {
            // Request camera permissions
            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                alert('Sorry, we need camera permissions to scan medication labels.');
                return null;
            }

            // Launch camera
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.9,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                return result.assets[0].uri;
            }

            return null;
        } catch (error) {
            console.error('Camera error:', error);
            return null;
        }
    },
};
