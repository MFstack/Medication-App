import React, { useState } from 'react';

export function MedicationForm({ onSubmit, onCancel, initialData }) {
    const [name, setName] = useState(initialData?.name || '');
    const [dosage, setDosage] = useState(initialData?.dosage || '');
    const [scheduleTime, setScheduleTime] = useState(initialData?.scheduleTime || '08:00');
    const [currentSupply, setCurrentSupply] = useState(initialData?.currentSupply || 30);
    const [refillThreshold, setRefillThreshold] = useState(initialData?.refillThreshold || 5);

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
            <h2 className="text-2xl font-bold mb-6 text-slate-900">
                {initialData ? 'Edit Medication' : 'Add New Medication'}
            </h2>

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
