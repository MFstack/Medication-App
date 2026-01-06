import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Camera, Loader2 } from 'lucide-react-native';
import { CameraService } from '../services/cameraService';
import { useOCR } from '../hooks/useOCR';
import { theme } from '../styles/theme';
import { CustomCameraScreen } from './CustomCameraScreen';

export function MedicationForm({ onSubmit, onCancel, initialData }) {
    const [name, setName] = useState(initialData?.name || '');
    const [dosage, setDosage] = useState(initialData?.dosage || '');
    const [scheduleTime, setScheduleTime] = useState(
        initialData?.scheduleTime || '08:00'
    );
    const [currentSupply, setCurrentSupply] = useState(
        initialData?.currentSupply?.toString() || '30'
    );
    const [refillThreshold, setRefillThreshold] = useState(
        initialData?.refillThreshold?.toString() || '5'
    );
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const { scanRegions, loading: ocrLoading, error: ocrError } = useOCR();

    const handleScan = () => {
        setShowCamera(true);
    };

    const handleCameraCapture = async (result) => {
        setShowCamera(false);
        if (!result) return;

        setIsScanning(true);

        try {
            // Use the region data from custom camera
            const ocrResult = await scanRegions(result.uri, result.nameRegion, result.dosageRegion);

            if (ocrResult) {
                // Populate form fields
                if (ocrResult.name) setName(ocrResult.name);
                if (ocrResult.dosage) setDosage(ocrResult.dosage);

                Alert.alert(
                    'Scan Complete',
                    `Found:\nName: ${ocrResult.name}\nDosage: ${ocrResult.dosage}\n\nPlease review and edit if needed.`,
                    [{ text: 'OK' }]
                );
            } else if (ocrError) {
                Alert.alert('Scan Failed', ocrError, [{ text: 'OK' }]);
            }
        } catch (error) {
            console.error('OCR Process Error:', error);
            Alert.alert('Error', 'Failed to process image');
        } finally {
            setIsScanning(false);
        }
    };


    const handleTimeChange = (event, selectedTime) => {
        setShowTimePicker(Platform.OS === 'ios');
        if (selectedTime) {
            const hours = String(selectedTime.getHours()).padStart(2, '0');
            const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
            setScheduleTime(`${hours}:${minutes}`);
        }
    };

    const handleSubmit = () => {
        if (!name.trim() || !dosage.trim()) {
            Alert.alert('Missing Information', 'Please fill in medication name and dosage.');
            return;
        }

        onSubmit({
            id: initialData?.id || Date.now(),
            name: name.trim(),
            dosage: dosage.trim(),
            scheduleTime,
            currentSupply: Number(currentSupply) || 0,
            refillThreshold: Number(refillThreshold) || 0,
            lastTakenDate: initialData?.lastTakenDate || null,
        });
    };

    // Parse time for DateTimePicker
    const getTimeAsDate = () => {
        const [hours, minutes] = scheduleTime.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.form}>
                    <View style={styles.formHeader}>
                        <Text style={styles.formTitle}>
                            {initialData ? 'Edit Medication' : 'Add New Medication'}
                        </Text>
                        {!initialData && (
                            <TouchableOpacity
                                onPress={handleScan}
                                disabled={isScanning}
                                style={styles.scanButton}
                                activeOpacity={0.7}
                            >
                                {isScanning ? (
                                    <Loader2 size={20} color={theme.colors.blue[700]} />
                                ) : (
                                    <Camera size={20} color={theme.colors.blue[700]} />
                                )}
                                <Text style={styles.scanButtonText}>
                                    {isScanning ? 'Scanning...' : 'Scan Label'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Medication Name</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="e.g., Aspirin"
                            placeholderTextColor={theme.colors.slate[300]}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Dosage</Text>
                        <TextInput
                            style={styles.input}
                            value={dosage}
                            onChangeText={setDosage}
                            placeholder="e.g., 100mg"
                            placeholderTextColor={theme.colors.slate[300]}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Time to Take</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setShowTimePicker(true)}
                        >
                            <Text style={styles.inputValue}>{scheduleTime}</Text>
                        </TouchableOpacity>
                        {showTimePicker && (
                            <DateTimePicker
                                value={getTimeAsDate()}
                                mode="time"
                                is24Hour={true}
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={handleTimeChange}
                            />
                        )}
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.field, styles.fieldHalf]}>
                            <Text style={styles.label}>Current Supply</Text>
                            <TextInput
                                style={styles.input}
                                value={currentSupply}
                                onChangeText={setCurrentSupply}
                                keyboardType="numeric"
                                placeholder="30"
                                placeholderTextColor={theme.colors.slate[300]}
                            />
                        </View>

                        <View style={[styles.field, styles.fieldHalf]}>
                            <Text style={styles.label}>Refill Warning At</Text>
                            <TextInput
                                style={styles.input}
                                value={refillThreshold}
                                onChangeText={setRefillThreshold}
                                keyboardType="numeric"
                                placeholder="5"
                                placeholderTextColor={theme.colors.slate[300]}
                            />
                        </View>
                    </View>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            onPress={onCancel}
                            style={styles.cancelButton}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleSubmit}
                            style={styles.submitButton}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.submitButtonText}>Save</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            <CustomCameraScreen
                visible={showCamera}
                onClose={() => setShowCamera(false)}
                onCapture={handleCameraCapture}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    form: {
        backgroundColor: '#ffffff',
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.lg,
        ...theme.shadows.lg,
    },
    formHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.lg,
    },
    formTitle: {
        fontSize: theme.typography.sizes.xxl,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.slate[900],
    },
    scanButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.blue[100],
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.borderRadius.md,
        gap: theme.spacing.sm,
    },
    scanButtonText: {
        fontSize: theme.typography.sizes.base,
        fontWeight: theme.typography.weights.semibold,
        color: theme.colors.blue[700],
    },
    field: {
        marginBottom: theme.spacing.lg,
    },
    fieldHalf: {
        flex: 1,
    },
    label: {
        fontSize: theme.typography.sizes.lg,
        fontWeight: theme.typography.weights.semibold,
        color: theme.colors.slate[700],
        marginBottom: theme.spacing.sm,
    },
    input: {
        borderWidth: 2,
        borderColor: theme.colors.slate[300],
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        fontSize: theme.typography.sizes.lg,
        color: theme.colors.slate[900],
        backgroundColor: '#ffffff',
    },
    inputValue: {
        fontSize: theme.typography.sizes.lg,
        color: theme.colors.slate[900],
    },
    row: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    actions: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        marginTop: theme.spacing.lg,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: theme.colors.slate[100],
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButtonText: {
        fontSize: theme.typography.sizes.lg,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.slate[600],
    },
    submitButton: {
        flex: 1,
        backgroundColor: theme.colors.blue[600],
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        ...theme.shadows.lg,
    },
    submitButtonText: {
        fontSize: theme.typography.sizes.lg,
        fontWeight: theme.typography.weights.bold,
        color: '#ffffff',
    },
});
