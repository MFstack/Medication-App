import React, { useState } from 'react';
import { Camera, CameraResultType } from '@capacitor/camera';
import { CameraService } from '../services/cameraService';
import { useOCR } from '../hooks/useOCR';
import { Camera as CameraIcon, Loader2 } from 'lucide-react';

export function MedicationForm({ onSubmit, onCancel, initialData }) {
    const [name, setName] = useState(initialData?.name || '');
    const [dosage, setDosage] = useState(initialData?.dosage || '');
    const [scheduleTime, setScheduleTime] = useState(initialData?.scheduleTime || '08:00');
    const [currentSupply, setCurrentSupply] = useState(initialData?.currentSupply || 30);
    const [refillThreshold, setRefillThreshold] = useState(initialData?.refillThreshold || 5);

    const { scanImage, loading: ocrLoading, error: ocrError } = useOCR();

    const handleScan = async () => {
        const imagePath = await CameraService.takePicture();
        if (imagePath) {
            const text = await scanImage(imagePath);
            if (text) {
                // Simple heuristic parsing
                // Look for common dosage patterns like "500mg", "10 mg", etc.
                const dosageMatch = text.match(/(\d+\s*(?:mg|g|mcg|ml))/i);
                if (dosageMatch) {
                    setDosage(dosageMatch[1]);
                }

                // For name, it's harder. We might just put the first meaningful line or let user edit.
                // Here we just try to clean up the text and let the user pick/edit.
                // For now, let's not overwrite name blindly if it's complex, but maybe we can find capitalized words.
                // A simple approach: split by lines, take the longest line that looks like a name?
                // Or just dump the text in a "Notes" field if we had one.
                // Let's try to find a line that isn't the dosage.
                const lines = text.split('\n').filter(l => l.trim().length > 3);
                const potentialName = lines.find(l => !l.match(/(\d+\s*(?:mg|g|mcg|ml))/i) && !l.match(/exp|lot|ndc/i));
                if (potentialName) {
                    setName(potentialName.trim());
                }
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            id: initialData?.id || Date.now(),
            name,
            dosage,
            scheduleTime,
            currentSupply: Number(currentSupply),
            refillThreshold: Number(refillThreshold),
            lastTakenDate: initialData?.lastTakenDate || null,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                    {initialData ? 'Edit Medication' : 'Add New Medication'}
                </h2>
                {!initialData && (
                    <button
                        type="button"
                        onClick={handleScan}
                        disabled={ocrLoading}
                        className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-200 transition-colors"
                    >
                        {ocrLoading ? <Loader2 className="animate-spin" size={20} /> : <CameraIcon size={20} />}
                        {ocrLoading ? 'Scanning...' : 'Scan Label'}
                    </button>
                )}
            </div>

            {ocrError && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    {ocrError}
                </div>
            )}

            <div className="space-y-6">
                <div>
                    <label className="block text-lg font-semibold text-slate-700 mb-2">Medication Name</label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-4 text-lg border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                        placeholder="e.g., Aspirin"
                    />
                </div>

                <div>
                    <label className="block text-lg font-semibold text-slate-700 mb-2">Dosage</label>
                    <input
                        type="text"
                        required
                        value={dosage}
                        onChange={(e) => setDosage(e.target.value)}
                        className="w-full p-4 text-lg border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                        placeholder="e.g., 100mg"
                    />
                </div>

                <div>
                    <label className="block text-lg font-semibold text-slate-700 mb-2">Time to Take</label>
                    <input
                        type="time"
                        required
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full p-4 text-lg border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-lg font-semibold text-slate-700 mb-2">Current Supply</label>
                        <input
                            type="number"
                            required
                            min="0"
                            value={currentSupply}
                            onChange={(e) => setCurrentSupply(e.target.value)}
                            className="w-full p-4 text-lg border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-lg font-semibold text-slate-700 mb-2">Refill Warning At</label>
                        <input
                            type="number"
                            required
                            min="0"
                            value={refillThreshold}
                            onChange={(e) => setRefillThreshold(e.target.value)}
                            className="w-full p-4 text-lg border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="flex gap-4 mt-8">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-4 text-lg font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="flex-1 py-4 text-lg font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg transition-colors"
                >
                    Save
                </button>
            </div>
        </form>
    );
}
