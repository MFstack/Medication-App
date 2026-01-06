import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pill, Calendar, Settings } from 'lucide-react-native';
import { theme } from '../styles/theme';

export function Layout({ children, activeTab, onTabChange }) {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Meds</Text>
            </View>

            <View style={styles.main}>{children}</View>

            <View style={styles.nav}>
                <NavButton
                    icon={Pill}
                    label="Pills"
                    isActive={activeTab === 'pills'}
                    onPress={() => onTabChange('pills')}
                />
                <NavButton
                    icon={Calendar}
                    label="Schedule"
                    isActive={activeTab === 'schedule'}
                    onPress={() => onTabChange('schedule')}
                />
                <NavButton
                    icon={Settings}
                    label="Refills"
                    isActive={activeTab === 'refills'}
                    onPress={() => onTabChange('refills')}
                />
            </View>
        </SafeAreaView>
    );
}

function NavButton({ icon: Icon, label, isActive, onPress }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.navButton, isActive && styles.navButtonActive]}
            activeOpacity={0.7}
        >
            <Icon
                size={32}
                color={isActive ? theme.colors.blue[700] : theme.colors.slate[500]}
                strokeWidth={isActive ? 2.5 : 2}
            />
            <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.slate[50],
    },
    header: {
        backgroundColor: theme.colors.blue[700],
        paddingVertical: theme.spacing.lg,
        paddingHorizontal: theme.spacing.md,
        ...theme.shadows.md,
    },
    headerTitle: {
        fontSize: theme.typography.sizes.xxxl,
        fontWeight: theme.typography.weights.bold,
        color: '#ffffff',
        textAlign: 'center',
    },
    main: {
        flex: 1,
        padding: theme.spacing.md,
    },
    nav: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderTopWidth: 2,
        borderTopColor: theme.colors.slate[200],
        paddingVertical: theme.spacing.sm,
        ...theme.shadows.md,
    },
    navButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
    },
    navButtonActive: {
        backgroundColor: theme.colors.blue[50],
    },
    navLabel: {
        fontSize: theme.typography.sizes.sm,
        color: theme.colors.slate[500],
        marginTop: 4,
    },
    navLabelActive: {
        color: theme.colors.blue[700],
        fontWeight: theme.typography.weights.bold,
    },
});
