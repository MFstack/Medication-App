import { useState } from 'react';
import Tesseract from 'tesseract.js';

export function useOCR() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const scanImage = async (imagePath) => {
        setLoading(true);
        setError(null);
        try {
            const result = await Tesseract.recognize(
                imagePath,
                'eng',
                { logger: m => console.log(m) }
            );
            return result.data.text;
        } catch (err) {
            console.error('OCR Error:', err);
            setError('Failed to scan image. Please try again.');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { scanImage, loading, error };
}
