import React from 'react';
import { Clock, AlertCircle, Check } from 'lucide-react';

export function MedicationCard({ med, onTake, onEdit, onDelete }) {
    const isLowSupply = med.currentSupply <= med.refillThreshold;
    const isTakenToday = med.lastTakenDate === new Date().toDateString();

    return (
        <div className={`bg-white rounded-2xl shadow-md p-6 mb-6 border-l-8 transition-all ${isTakenToday ? 'border-green-500 opacity-80' : 'border-blue-600'
            }`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-bold text-slate-900 leading-tight">{med.name}</h3>
                    <p className="text-xl text-slate-600 mt-1">{med.dosage}</p>
                </div>
                <div className="flex items-center text-slate-600 bg-slate-100 px-4 py-2 rounded-full">
                    <Clock size={24} className="mr-2" />
                    <span className="font-bold text-lg">{med.scheduleTime}</span>
                </div>
            </div>

            {isLowSupply && (
                <div className="flex items-center text-amber-800 bg-amber-50 p-4 rounded-xl mb-5 border-2 border-amber-200">
                    <AlertCircle size={28} className="mr-3 flex-shrink-0" />
                    <span className="font-bold text-lg">Low supply! Only {med.currentSupply} left.</span>
                </div>
            )}

            <div className="flex gap-4 mt-2">
                {isTakenToday ? (
                    <div className="flex-1 bg-green-100 text-green-800 py-4 rounded-xl text-xl font-bold flex items-center justify-center border-2 border-green-200">
                        <Check size={28} className="mr-2" />
                        Taken Today
                    </div>
                ) : (
                    <button
                        onClick={onTake}
                        className="flex-1 bg-blue-600 text-white py-4 rounded-xl text-xl font-bold shadow-lg active:scale-95 transition-transform hover:bg-blue-700 flex items-center justify-center"
                    >
                        Take Now
                    </button>
                )}

                {/* Edit button is secondary, smaller */}
                <button
                    onClick={onEdit}
                    className="px-6 py-4 text-slate-600 font-bold rounded-xl border-2 border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors"
                    aria-label={`Edit ${med.name}`}
                >
                    Edit
                </button>

                <button
                    onClick={onDelete}
                    className="px-6 py-4 text-red-600 font-bold rounded-xl border-2 border-red-100 hover:bg-red-50 hover:border-red-200 transition-colors"
                    aria-label={`Delete ${med.name}`}
                >
                    Delete
                </button>
            </div>
        </div>
    );
}
