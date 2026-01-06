import { useState } from 'react';
import { OCRService } from '../services/ocrService';

export function useOCR() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const scanImage = async (imagePath) => {
        setLoading(true);
        setError(null);

        try {
            // Extract text from image using OCR.space API
            const text = await OCRService.extractText(imagePath);

            // Parse medication information from the text
            const medicationInfo = OCRService.parseMedicationInfo(text);

            return {
                fullText: text,
                ...medicationInfo,
            };
        } catch (err) {
            console.error('OCR Error:', err);
            setError(err.message || 'Failed to scan image. Please try again.');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const scanRegions = async (imagePath, nameRegion, dosageRegion) => {
        setLoading(true);
        setError(null);

        try {
            const result = await OCRService.extractTextFromRegions(imagePath, nameRegion, dosageRegion);
            return result;
        } catch (err) {
            console.error('OCR Regions Error:', err);
            setError(err.message || 'Failed to scan regions. Please try again.');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { scanImage, scanRegions, loading, error };
}
