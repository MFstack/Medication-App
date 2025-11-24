import React from 'react';
import { Pill, Calendar, Settings } from 'lucide-react';

export function Layout({ children, activeTab, onTabChange }) {
    return (
        <div className="min-h-screen bg-slate-50 pb-28">
            <header className="bg-blue-700 text-white p-6 shadow-lg sticky top-0 z-10">
                <h1 className="text-3xl font-bold text-center tracking-tight">My Meds</h1>
            </header>

            <main className="p-4 max-w-lg mx-auto w-full">
                {children}
            </main>

            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-slate-200 p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
                <div className="max-w-lg mx-auto flex justify-around items-center">
                    <NavButton
                        icon={Pill}
                        label="Pills"
                        isActive={activeTab === 'pills'}
                        onClick={() => onTabChange('pills')}
                    />
                    <NavButton
                        icon={Calendar}
                        label="Schedule"
                        isActive={activeTab === 'schedule'}
                        onClick={() => onTabChange('schedule')}
                    />
                    <NavButton
                        icon={Settings}
                        label="Refills"
                        isActive={activeTab === 'refills'}
                        onClick={() => onTabChange('refills')}
                    />
                </div>
            </nav>
        </div>
    );
}

function NavButton({ icon: Icon, label, isActive, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center w-full py-3 rounded-xl transition-all duration-200 ${isActive
                    ? 'text-blue-700 bg-blue-50 font-bold scale-105'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
        >
            <Icon size={32} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
            <span className="text-sm">{label}</span>
        </button>
    );
}
