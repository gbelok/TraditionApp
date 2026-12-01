import { RelativePathString, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { toggleTask } from '../../src/store/slices/userSlice';
import { getTaskSections, TaskSection } from '../../src/constants/tasks';

export default function SelectTasks() {
	const dispatch = useAppDispatch();
	const selectedTasks = useAppSelector(state => state.user.selectedTasks);
	const religion = useAppSelector(state => state.user.religion);
	const partnerReligion = useAppSelector(state => state.user.partnerReligion);
    const router = useRouter();

	// Get task sections based on both partners' religions
	const taskSections = useMemo(
		() => getTaskSections(religion, partnerReligion),
		[religion, partnerReligion]
	);

	const toggle = (task: string) => {
		dispatch(toggleTask(task));
	};

    const handleConfirm = () => {
        setTimeout(() => {
            // const route = `../../app/screens/${nextScreen?.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/,'')}`;
            const route = `/screens/EventDashboard`;
            console.log('Navigating to route:', route);
            if (route) {
                router.push(route as RelativePathString);
            } 
        }, 150);
    };

	const renderTask = (task: string, showDivider = true) => (
		<View key={task}>
			<TouchableOpacity style={styles.row} onPress={() => toggle(task)} activeOpacity={0.8}>
				<View style={[styles.checkbox, selectedTasks[task] && styles.checkboxChecked]}>
					{selectedTasks[task] && <View style={styles.checkboxInner} />}
				</View>
				<Text style={styles.taskLabel}>{task}</Text>
			</TouchableOpacity>
			{showDivider && <View style={styles.divider} />}
		</View>
	);

	const renderSection = (section: TaskSection, isLastSection: boolean) => (
		<View key={section.title} style={styles.tasksSection}>
			{taskSections.length > 1 && (
				<Text style={styles.sectionTitle}>{section.title}</Text>
			)}
			{section.tasks.map((task, i) =>
				renderTask(task, i !== section.tasks.length - 1)
			)}
			{!isLastSection && <View style={styles.sectionDivider} />}
		</View>
	);

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
			<Text style={styles.title}>Task Assistance</Text>
			<Text style={styles.sectionHeader}>What task do you need help with?</Text>
			{taskSections.map((section, i) =>
				renderSection(section, i === taskSections.length - 1)
			)}
            <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => handleConfirm()}>
                <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	contentContainer: {
		paddingTop: 48,
		paddingHorizontal: 16,
		paddingBottom: 32,
	},
	title: {
		fontSize: 20,
		fontWeight: '700',
		alignSelf: 'center',
		marginBottom: 24,
		fontFamily: 'System',
	},
	sectionHeader: {
		fontSize: 16,
		fontWeight: '700',
		marginTop: 16,
		marginBottom: 8,
		fontFamily: 'System',
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: '600',
		color: '#AD7C00',
		marginTop: 16,
		marginBottom: 12,
		fontFamily: 'System',
	},
	tasksSection: {
		marginBottom: 8,
	},
	sectionDivider: {
		height: 1,
		backgroundColor: '#ddd',
		marginVertical: 16,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 10,
	},
	checkbox: {
		width: 24,
		height: 24,
		borderWidth: 2,
		borderColor: '#888',
		borderRadius: 4,
		marginRight: 16,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#fff',
	},
	checkboxChecked: {
		borderColor: '#AD7C00',
	},
	checkboxInner: {
		width: 12,
		height: 12,
		backgroundColor: '#222',
		borderRadius: 2,
	},
	taskLabel: {
		fontSize: 16,
		color: '#222',
		fontFamily: 'System',
	},
	divider: {
		height: 1,
		backgroundColor: '#eee',
		marginLeft: 40,
	},
    confirmButton: {
		backgroundColor: '#AD7C00',
		borderRadius: 24,
		paddingVertical: 16,
		alignItems: 'center',
		marginTop: 16,
		width: '100%',
	},
	confirmText: {
		color: '#fff',
		fontSize: 18,
		fontWeight: '600',
		fontFamily: 'System',
	},
});
