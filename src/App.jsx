import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { MedicationCard } from './components/MedicationCard';
import { MedicationForm } from './components/MedicationForm';
import { Plus, AlertTriangle } from 'lucide-react';

function App() {
  // Load from local storage or default to empty
  const [medications, setMedications] = useState(() => {
    const saved = localStorage.getItem('medications');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState('pills');
  const [isAdding, setIsAdding] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);

  // Request notification permission on load
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(setNotificationPermission);
    }
  }, []);

  // Check for notifications every 10 seconds
  useEffect(() => {
    const checkReminders = () => {
      if (notificationPermission !== 'granted') {
        console.log('Notification permission not granted yet.');
        return;
      }

      const now = new Date();

      // Helper to format time as HH:MM
      const formatTime = (date) => {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
      };

      const timeNow = formatTime(now);
      const timeIn5Mins = formatTime(new Date(now.getTime() + 5 * 60000));

      console.log(`Checking reminders at ${timeNow}. Looking for ${timeNow} or ${timeIn5Mins}`);

      medications.forEach(med => {
        // Don't notify if already taken today
        if (med.lastTakenDate === now.toDateString()) return;

        // Prevent duplicate notifications in the same minute (simple debounce)
        const lastNotified = sessionStorage.getItem(`notified-${med.id}-${timeNow}`);
        if (lastNotified) return;

        let title = '';
        let body = '';

        if (med.scheduleTime === timeIn5Mins) {
          title = `Upcoming: ${med.name}`;
          body = `Time to take your ${med.dosage} in 5 minutes!`;
        } else if (med.scheduleTime === timeNow) {
          title = `Take Now: ${med.name}`;
          body = `It's time to take your ${med.dosage} now!`;
        }

        if (title) {
          console.log('Triggering notification:', title);

          // Mark as notified for this minute so we don't spam every 10s
          sessionStorage.setItem(`notified-${med.id}-${timeNow}`, 'true');

          // Send notification
          new Notification(title, {
            body: body,
            icon: '/vite.svg',
            requireInteraction: true,
            tag: med.id // Replace existing notification for this med
          });

          // Buzz!
          if (navigator.vibrate) {
            navigator.vibrate([500, 200, 500]);
          }

          // Play sound
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
          audio.play().catch(e => console.warn('Audio play blocked by browser:', e));

          // Also show a browser alert as a fallback if they are looking at the screen
          // alert(`${title}\n${body}`); // Optional: might be too intrusive
        }
      });
    };

    // Check every 10 seconds to ensure we catch the minute change quickly
    const interval = setInterval(checkReminders, 10000);
    return () => clearInterval(interval);
  }, [medications, notificationPermission]);

  // Save to local storage whenever medications change
  useEffect(() => {
    localStorage.setItem('medications', JSON.stringify(medications));
  }, [medications]);

  const handleSaveMedication = (med) => {
    if (editingMed) {
      setMedications(medications.map(m => m.id === med.id ? med : m));
      setEditingMed(null);
    } else {
      setMedications([...medications, med]);
      setIsAdding(false);
    }
  };

  const handleTakeMedication = (id) => {
    setMedications(medications.map(med => {
      if (med.id === id) {
        return {
          ...med,
          currentSupply: Math.max(0, med.currentSupply - 1),
          lastTakenDate: new Date().toDateString()
        };
      }
      return med;
    }));
  };

  const handleDeleteMedication = (id) => {
    if (window.confirm('Are you sure you want to delete this medication?')) {
      setMedications(medications.filter(m => m.id !== id));
      setEditingMed(null);
    }
  };

  // Filter content based on active tab
  const getFilteredContent = () => {
    if (isAdding || editingMed) {
      return (
        <MedicationForm
          onSubmit={handleSaveMedication}
          onCancel={() => {
            setIsAdding(false);
            setEditingMed(null);
          }}
          initialData={editingMed}
        />
      );
    }

    if (activeTab === 'pills') {
      return (
        <>
          {medications.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Plus size={40} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">No Medications Yet</h2>
              <p className="text-slate-600 mb-8">Add your first medication to get started.</p>
            </div>
          ) : (
            medications.map(med => (
              <MedicationCard
                key={med.id}
                med={med}
                onTake={() => handleTakeMedication(med.id)}
                onEdit={() => setEditingMed(med)}
                onDelete={() => handleDeleteMedication(med.id)}
              />
            ))
          )}

          <button
            onClick={() => setIsAdding(true)}
            className="fixed bottom-24 right-6 bg-blue-600 text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all z-30"
            aria-label="Add Medication"
          >
            <Plus size={32} />
          </button>

          {/* Debug/Test Button */}
          <button
            onClick={() => {
              if (Notification.permission === 'granted') {
                new Notification('Test Notification', { body: 'This is how it will look!' });
                if (navigator.vibrate) navigator.vibrate([200]);
                new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(e => console.log(e));
              } else {
                Notification.requestPermission().then(setNotificationPermission);
              }
            }}
            className="fixed bottom-24 left-6 bg-slate-200 text-slate-600 w-12 h-12 rounded-full shadow-md flex items-center justify-center hover:bg-slate-300 z-30"
            aria-label="Test Notification"
          >
            <span className="text-xs font-bold">Test</span>
          </button>
        </>
      );
    }

    if (activeTab === 'schedule') {
      // Sort by time
      const sortedMeds = [...medications].sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime));

      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Daily Schedule</h2>
          {sortedMeds.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No scheduled medications.</p>
          ) : (
            sortedMeds.map(med => (
              <div key={med.id} className="flex items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-lg mr-4 text-lg">
                  {med.scheduleTime}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{med.name}</h3>
                  <p className="text-slate-500">{med.dosage}</p>
                </div>
              </div>
            ))
          )}
        </div>
      );
    }

    if (activeTab === 'refills') {
      const lowSupplyMeds = medications.filter(m => m.currentSupply <= m.refillThreshold);

      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Refill Needed</h2>
          {lowSupplyMeds.length === 0 ? (
            <div className="text-center py-12 bg-green-50 rounded-2xl border border-green-100">
              <p className="text-green-800 font-bold text-xl">All good!</p>
              <p className="text-green-600">You have enough supply for now.</p>
            </div>
          ) : (
            lowSupplyMeds.map(med => (
              <div key={med.id} className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-200">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="text-amber-600 flex-shrink-0" size={32} />
                  <div>
                    <h3 className="font-bold text-xl text-slate-900">{med.name}</h3>
                    <p className="text-amber-800 font-medium text-lg mt-1">
                      Only {med.currentSupply} left!
                    </p>
                    <p className="text-slate-600 mt-2">
                      Please contact your pharmacy to refill this prescription soon.
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      );
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={(tab) => {
      setActiveTab(tab);
      setIsAdding(false);
      setEditingMed(null);
    }}>
      {getFilteredContent()}
    </Layout>
  );
}

export default App;
