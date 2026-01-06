import * as FileSystem from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

// OCR.space API endpoint
const OCR_API_URL = 'https://api.ocr.space/parse/image';
// Free API key (limited to 500 requests/day)
// Users can get their own key from https://ocr.space/ocrapi
const FREE_API_KEY = 'K87899142388957';

export const OCRService = {
    /**
     * Extract text from an image using OCR.space API
     * @param {string} imageUri - Local URI of the image
     * @returns {Promise<string>} - Extracted text
     */
    async extractText(imageUri) {
        try {
            // Read the image file as base64
            const base64 = await FileSystem.readAsStringAsync(imageUri, {
                encoding: 'base64',
            });

            // Create form data for the API request
            const formData = new FormData();
            formData.append('base64Image', `data:image/jpeg;base64,${base64}`);
            formData.append('apikey', FREE_API_KEY);
            formData.append('language', 'eng');
            formData.append('isOverlayRequired', 'false');
            formData.append('detectOrientation', 'true');
            formData.append('scale', 'true');
            formData.append('OCREngine', '2'); // Use OCR Engine 2 for better accuracy

            // Send request to OCR.space API
            const response = await fetch(OCR_API_URL, {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            // Check if OCR was successful
            if (result.OCRExitCode === 1 && result.ParsedResults && result.ParsedResults.length > 0) {
                const text = result.ParsedResults[0].ParsedText;
                return text;
            } else {
                const errorMessage = result.ErrorMessage || 'Unknown OCR error';
                throw new Error(errorMessage);
            }
        } catch (error) {
            console.error('OCR Error:', error);
            throw error;
        }
    },

    /**
     * Extract text from specific regions of an image
     * @param {string} imageUri - URI of the full image
     * @param {Object} nameRegion - {x, y, width, height} in percentages (0-1)
     * @param {Object} dosageRegion - {x, y, width, height} in percentages (0-1)
     * @returns {Promise<Object>} - { name, dosage, fullText }
     */
    async extractTextFromRegions(imageUri, nameRegion, dosageRegion) {
        try {
            // Get image dimensions to convert percentages to pixels
            // We'll use manipulateAsync to get dimensions implicitly by cropping relative to assumed size?
            // Actually manipulateAsync 'crop' expects pixels.
            // We need image dimensions. simple way: extract generic text to get full text OR use Image.getSize

            // For now, let's try to just accept the full image and crop it twice.
            // We need to know the image size to calculate crop pixels.
            const { width, height } = await new Promise((resolve, reject) => {
                // We can't use Image.getSize easily without importing Image from react-native which might not be available in service
                // But we can use manipulateAsync with no actions to get info? No.
                // Let's rely on the caller passing dimensions or assume standard aspect ratio?
                // Actually CustomCameraScreen captures at specific resolution.
                // Better approach: Pass full image to extractText, but that doesn't crop.

                // Let's use a small trick: manipulateAsync returns width/height
                resolve({ width: 0, height: 0 }); // Placeholder
            });

            // To properly crop, we DO need dimensions. 
            // Let's change this method to assume the caller handles cropping OR
            // just use the full image for now and filter the text? No, user wants regions.

            // Let's update the function signature to accept dimensions or use expo-image-manipulator to find them.
            // ...Wait, manipulateAsync result includes width/height.

            const originalImage = await manipulateAsync(imageUri, [], { format: SaveFormat.JPEG });
            const imgWidth = originalImage.width;
            const imgHeight = originalImage.height;

            const cropRegion = async (region) => {
                const crop = {
                    originX: Math.round(region.x * imgWidth),
                    originY: Math.round(region.y * imgHeight),
                    width: Math.round(region.width * imgWidth),
                    height: Math.round(region.height * imgHeight),
                };

                // Validate crop constraints
                crop.originX = Math.max(0, crop.originX);
                crop.originY = Math.max(0, crop.originY);
                crop.width = Math.min(imgWidth - crop.originX, crop.width);
                crop.height = Math.min(imgHeight - crop.originY, crop.height);

                const cropped = await manipulateAsync(
                    imageUri,
                    [{ crop }],
                    { format: SaveFormat.JPEG, compress: 1 }
                );
                return cropped.uri;
            };

            const [nameImageUri, dosageImageUri] = await Promise.all([
                cropRegion(nameRegion),
                cropRegion(dosageRegion)
            ]);

            // Run OCR on both crops parallel
            const [nameText, dosageText] = await Promise.all([
                this.extractText(nameImageUri),
                this.extractText(dosageImageUri)
            ]);

            return {
                name: nameText.trim().split('\n')[0] || '', // Take first line as name
                dosage: dosageText.trim() || '',
                fullText: `Name Region:\n${nameText}\n\nDosage Region:\n${dosageText}`
            };
        } catch (error) {
            console.error('Region OCR Error:', error);
            throw error;
        }
    },

    /**
     * Parse medication information from OCR text
     * @param {string} text - OCR extracted text
     * @returns {Object} - Parsed medication info {name, dosage}
     */
    parseMedicationInfo(text) {
        if (!text) {
            return { name: '', dosage: '' };
        }

        let name = '';
        let dosage = '';

        // Look for dosage patterns like "500mg", "10 mg", "2.5mg", "100mcg", "5ml", etc.
        const dosageMatch = text.match(/(\d+\.?\d*\s*(?:mg|g|mcg|µg|ml|mL|units?|IU))/i);
        if (dosageMatch) {
            dosage = dosageMatch[1].trim();
        }

        // Split text into lines
        const lines = text.split(/\n|\r/).filter(line => line.trim().length > 2);

        // Try to find medication name
        // Usually the medication name is one of the first capitalized lines
        // that doesn't contain dosage information or common pharmacy terms
        const excludePatterns = /(?:exp|lot|ndc|rx|refill|qty|take|tablet|capsule|pill|pharmacy|date|doctor|dr\.|prescription)/i;

        for (const line of lines) {
            const cleanLine = line.trim();

            // Skip lines with dosage info or common pharmacy terms
            if (excludePatterns.test(cleanLine)) continue;

            // Skip lines that are too short or too long
            if (cleanLine.length < 3 || cleanLine.length > 50) continue;

            // Skip lines that are mostly numbers
            if (/^\d+$/.test(cleanLine)) continue;

            // If line has mostly capital letters or title case, it might be the name
            if (/^[A-Z][A-Za-z\s-]*$/.test(cleanLine)) {
                name = cleanLine;
                break;
            }
        }

        // If we didn't find a name, use the first non-dosage line
        if (!name && lines.length > 0) {
            name = lines[0].trim();
        }

        return { name, dosage };
    },
};
