import AsyncStorage from '@react-native-async-storage/async-storage';

const MEDICATIONS_KEY = '@medications';

export const StorageService = {
    async getMedications() {
        try {
            const jsonValue = await AsyncStorage.getItem(MEDICATIONS_KEY);
            return jsonValue != null ? JSON.parse(jsonValue) : [];
        } catch (e) {
            console.error('Error loading medications:', e);
            return [];
        }
    },

    async saveMedications(medications) {
        try {
            const jsonValue = JSON.stringify(medications);
            await AsyncStorage.setItem(MEDICATIONS_KEY, jsonValue);
        } catch (e) {
            console.error('Error saving medications:', e);
        }
    },
};
