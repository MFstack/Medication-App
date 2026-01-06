import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Clock, AlertCircle, Check } from 'lucide-react-native';
import { theme } from '../styles/theme';

export function MedicationCard({ med, onTake, onEdit, onDelete }) {
    const isLowSupply = med.currentSupply <= med.refillThreshold;
    const isTakenToday = med.lastTakenDate === new Date().toDateString();

    return (
        <View style={[styles.card, isTakenToday ? styles.cardTaken : styles.cardActive]}>
            <View style={styles.header}>
                <View style={styles.nameContainer}>
                    <Text style={styles.name}>{med.name}</Text>
                    <Text style={styles.dosage}>{med.dosage}</Text>
                </View>
                <View style={styles.timeChip}>
                    <Clock size={24} color={theme.colors.slate[600]} />
                    <Text style={styles.time}>{med.scheduleTime}</Text>
                </View>
            </View>

            {isLowSupply && (
                <View style={styles.warningBox}>
                    <AlertCircle size={28} color={theme.colors.amber[800]} />
                    <Text style={styles.warningText}>
                        Low supply! Only {med.currentSupply} left.
                    </Text>
                </View>
            )}

            <View style={styles.actions}>
                {isTakenToday ? (
                    <View style={styles.takenBadge}>
                        <Check size={28} color={theme.colors.green[800]} />
                        <Text style={styles.takenText}>Taken Today</Text>
                    </View>
                ) : (
                    <TouchableOpacity
                        onPress={onTake}
                        style={styles.takeButton}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.takeButtonText}>Take Now</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity onPress={onEdit} style={styles.editButton} activeOpacity={0.8}>
                    <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={onDelete} style={styles.deleteButton} activeOpacity={0.8}>
                    <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.lg,
        marginBottom: theme.spacing.lg,
        borderLeftWidth: 8,
        ...theme.shadows.md,
    },
    cardActive: {
        borderLeftColor: theme.colors.blue[600],
    },
    cardTaken: {
        borderLeftColor: theme.colors.green[500],
        opacity: 0.8,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: theme.spacing.md,
    },
    nameContainer: {
        flex: 1,
    },
    name: {
        fontSize: theme.typography.sizes.xxl,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.slate[900],
        marginBottom: 4,
    },
    dosage: {
        fontSize: theme.typography.sizes.xl,
        color: theme.colors.slate[600],
    },
    timeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.slate[100],
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.borderRadius.full,
    },
    time: {
        fontSize: theme.typography.sizes.lg,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.slate[600],
        marginLeft: theme.spacing.sm,
    },
    warningBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.amber[50],
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderWidth: 2,
        borderColor: theme.colors.amber[200],
        marginBottom: theme.spacing.md,
    },
    warningText: {
        fontSize: theme.typography.sizes.lg,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.amber[800],
        marginLeft: theme.spacing.md,
        flex: 1,
    },
    actions: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        marginTop: theme.spacing.sm,
    },
    takenBadge: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: theme.colors.green[100],
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderWidth: 2,
        borderColor: theme.colors.green[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
    takenText: {
        fontSize: theme.typography.sizes.xl,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.green[800],
        marginLeft: theme.spacing.sm,
    },
    takeButton: {
        flex: 1,
        backgroundColor: theme.colors.blue[600],
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        ...theme.shadows.lg,
    },
    takeButtonText: {
        fontSize: theme.typography.sizes.xl,
        fontWeight: theme.typography.weights.bold,
        color: '#ffffff',
    },
    editButton: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderWidth: 2,
        borderColor: theme.colors.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
    editButtonText: {
        fontSize: theme.typography.sizes.base,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.slate[600],
    },
    deleteButton: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderWidth: 2,
        borderColor: theme.colors.errorLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButtonText: {
        fontSize: theme.typography.sizes.base,
        fontWeight: theme.typography.weights.bold,
        color: theme.colors.error,
    },
});
