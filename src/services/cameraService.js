import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export const CameraService = {
    async takePicture() {
        try {
            const image = await Camera.getPhoto({
                quality: 90,
                allowEditing: true,
                resultType: CameraResultType.Uri,
                source: CameraSource.Camera
            });

            return image.webPath;
        } catch (error) {
            console.error('Camera error:', error);
            // User cancelled or permission denied
            return null;
        }
    }
};
