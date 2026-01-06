import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Plus, AlertTriangle } from 'lucide-react-native';
import { Layout } from './components/Layout';
import { MedicationCard } from './components/MedicationCard';
import { MedicationForm } from './components/MedicationForm';
import { StorageService } from './services/storageService';
import { NotificationService } from './services/notificationService';
import { theme } from './styles/theme';

export default function App() {
  const [medications, setMedications] = useState([]);
  const [activeTab, setActiveTab] = useState('pills');
  const [isAdding, setIsAdding] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load medications from storage on startup
  useEffect(() => {
    loadMedications();
    requestNotificationPermissions();
  }, []);

  const loadMedications = async () => {
    const meds = await StorageService.getMedications();
    setMedications(meds);
    setIsLoaded(true);
  };

  const saveMedications = async (meds) => {
    await StorageService.saveMedications(meds);
    setMedications(meds);
  };

  const requestNotificationPermissions = async () => {
    const granted = await NotificationService.requestPermissions();
    if (!granted) {
      Alert.alert(
        'Notifications Disabled',
        'You won\'t receive medication reminders. Please enable notifications in settings.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleSaveMedication = async (med) => {
    let updatedMeds;
    if (editingMed) {
      updatedMeds = medications.map((m) => (m.id === med.id ? med : m));
      setEditingMed(null);
    } else {
      updatedMeds = [...medications, med];
      setIsAdding(false);
    }

    await saveMedications(updatedMeds);

    // Schedule notifications for this medication
    await NotificationService.scheduleMedicationNotifications(med);
  };

  const handleTakeMedication = async (id) => {
    const updatedMeds = medications.map((med) => {
      if (med.id === id) {
        return {
          ...med,
          currentSupply: Math.max(0, med.currentSupply - 1),
          lastTakenDate: new Date().toDateString(),
        };
      }
      return med;
    });

    await saveMedications(updatedMeds);
  };

  const handleDeleteMedication = async (id) => {
    Alert.alert(
      'Delete Medication',
      'Are you sure you want to delete this medication?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            // Cancel notifications for this medication
            await NotificationService.cancelMedicationNotifications(id);

            const updatedMeds = medications.filter((m) => m.id !== id);
            await saveMedications(updatedMeds);
            setEditingMed(null);
          },
        },
      ]
    );
  };

  const renderContent = () => {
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
          <ScrollView showsVerticalScrollIndicator={false}>
            {medications.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Plus size={40} color={theme.colors.blue[600]} />
                </View>
                <Text style={styles.emptyTitle}>No Medications Yet</Text>
                <Text style={styles.emptyText}>
                  Add your first medication to get started.
                </Text>
              </View>
            ) : (
              medications.map((med) => (
                <MedicationCard
                  key={med.id}
                  med={med}
                  onTake={() => handleTakeMedication(med.id)}
                  onEdit={() => setEditingMed(med)}
                  onDelete={() => handleDeleteMedication(med.id)}
                />
              ))
            )}
          </ScrollView>

          <TouchableOpacity
            onPress={() => setIsAdding(true)}
            style={styles.fab}
            activeOpacity={0.8}
          >
            <Plus size={32} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={NotificationService.sendTestNotification}
            style={styles.testButton}
            activeOpacity={0.8}
          >
            <Text style={styles.testButtonText}>Test</Text>
          </TouchableOpacity>
        </>
      );
    }

    if (activeTab === 'schedule') {
      const sortedMeds = [...medications].sort((a, b) =>
        a.scheduleTime.localeCompare(b.scheduleTime)
      );

      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Daily Schedule</Text>
          {sortedMeds.length === 0 ? (
            <Text style={styles.emptySchedule}>No scheduled medications.</Text>
          ) : (
            sortedMeds.map((med) => (
              <View key={med.id} style={styles.scheduleItem}>
                <View style={styles.scheduleTime}>
                  <Text style={styles.scheduleTimeText}>{med.scheduleTime}</Text>
                </View>
                <View style={styles.scheduleInfo}>
                  <Text style={styles.scheduleName}>{med.name}</Text>
                  <Text style={styles.scheduleDosage}>{med.dosage}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      );
    }

    if (activeTab === 'refills') {
      const lowSupplyMeds = medications.filter(
        (m) => m.currentSupply <= m.refillThreshold
      );

      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Refill Needed</Text>
          {lowSupplyMeds.length === 0 ? (
            <View style={styles.allGood}>
              <Text style={styles.allGoodTitle}>All good!</Text>
              <Text style={styles.allGoodText}>
                You have enough supply for now.
              </Text>
            </View>
          ) : (
            lowSupplyMeds.map((med) => (
              <View key={med.id} style={styles.refillCard}>
                <View style={styles.refillContent}>
                  <AlertTriangle size={32} color={theme.colors.amber[600]} />
                  <View style={styles.refillInfo}>
                    <Text style={styles.refillName}>{med.name}</Text>
                    <Text style={styles.refillWarning}>
                      Only {med.currentSupply} left!
                    </Text>
                    <Text style={styles.refillMessage}>
                      Please contact your pharmacy to refill this prescription soon.
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      );
    }
  };

  if (!isLoaded) {
    return <View style={styles.loading} />;
  }

  return (
    <>
      <StatusBar style="light" />
      <Layout
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setIsAdding(false);
          setEditingMed(null);
        }}
      >
        {renderContent()}
      </Layout>
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.md,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.blue[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.slate[900],
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.slate[600],
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.blue[600],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  testButton: {
    position: 'absolute',
    bottom: 96,
    left: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.slate[200],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  testButtonText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.slate[600],
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.slate[900],
    marginBottom: theme.spacing.md,
  },
  emptySchedule: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.slate[500],
    textAlign: 'center',
    paddingVertical: theme.spacing.xl,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: theme.colors.slate[100],
  },
  scheduleTime: {
    backgroundColor: theme.colors.blue[100],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginRight: theme.spacing.md,
  },
  scheduleTimeText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.blue[800],
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleName: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.slate[900],
    marginBottom: 2,
  },
  scheduleDosage: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.slate[500],
  },
  allGood: {
    backgroundColor: theme.colors.green[100],
    padding: theme.spacing.xxl,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.green[200],
    alignItems: 'center',
  },
  allGoodTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.green[800],
    marginBottom: theme.spacing.sm,
  },
  allGoodText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.green[800],
  },
  refillCard: {
    backgroundColor: theme.colors.amber[50],
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.colors.amber[200],
    marginBottom: theme.spacing.md,
  },
  refillContent: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  refillInfo: {
    flex: 1,
  },
  refillName: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.slate[900],
    marginBottom: theme.spacing.xs,
  },
  refillWarning: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.amber[800],
    marginBottom: theme.spacing.sm,
  },
  refillMessage: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.slate[600],
  },
});
