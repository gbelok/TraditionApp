import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RelativePathString, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppDispatch } from '../../src/store/hooks';
import { setEventDate } from '../../src/store/slices/userSlice';

export default function SelectDate() {
	const [date, setDate] = useState<Date | null>(null);
	const [showPicker, setShowPicker] = useState(false);
	const [noDate, setNoDate] = useState(false);
    const router = useRouter();
	const dispatch = useAppDispatch();

	const handleDateChange = (event: any, selectedDate?: Date) => {
		setShowPicker(Platform.OS === 'ios');
		if (selectedDate) {
			setDate(selectedDate);
			setNoDate(false);
		}
	};

    const handleConfirm = () => {
			// Save date to Redux store
			if (date) {
				dispatch(setEventDate(date.toISOString()));
			} else {
				dispatch(setEventDate(null));
			}

            setTimeout(() => {
                // const route = `../../app/screens/${nextScreen?.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/,'')}`;
                const route = `/screens/SelectTasks`;
                console.log('Navigating to route:', route);
                if (route) {
                    router.push(route as RelativePathString);
                }
            }, 150);
        };

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Event Date</Text>
			<TouchableOpacity
				style={styles.dateInput}
				onPress={() => setShowPicker(true)}
				disabled={noDate}
				activeOpacity={0.8}
			>
				<Ionicons name="calendar-outline" size={22} color="#444" style={{ marginRight: 8 }} />
				<Text style={styles.dateText}>
					{date ? date.toLocaleDateString() : 'Select Date'}
				</Text>
			</TouchableOpacity>
			{showPicker && (
				<DateTimePicker
					value={date || new Date()}
					mode="date"
					display="default"
					onChange={handleDateChange}
				/>
			)}
			<TouchableOpacity
				style={styles.radioRow}
				onPress={() => {
					setNoDate(true);
					setDate(null);
				}}
				activeOpacity={0.8}
			>
				<View style={[styles.radioOuter, noDate && styles.radioOuterActive]}>
					{noDate && <View style={styles.radioInner} />}
				</View>
				<Text style={styles.radioLabel}>Don’t Have One</Text>
			</TouchableOpacity>
			<TouchableOpacity 
                style={styles.confirmButton}
                onPress={() => handleConfirm()}>
				<Text style={styles.confirmText}>Confirm</Text>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
		paddingTop: 48,
		paddingHorizontal: 16,
	},
	title: {
		fontSize: 20,
		fontWeight: '700',
		alignSelf: 'center',
		marginBottom: 32,
		fontFamily: 'System',
	},
	dateInput: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#F6F0DE',
		borderRadius: 16,
		paddingVertical: 16,
		paddingHorizontal: 16,
		marginBottom: 32,
		width: '100%',
	},
	dateText: {
		fontSize: 18,
		color: '#444',
		fontFamily: 'System',
	},
	radioRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 40,
	},
	radioOuter: {
		width: 28,
		height: 28,
		borderRadius: 14,
		borderWidth: 2,
		borderColor: '#AD7C00',
		alignItems: 'center',
		justifyContent: 'center',
		marginRight: 12,
	},
	radioOuterActive: {
		borderColor: '#AD7C00',
	},
	radioInner: {
		width: 14,
		height: 14,
		borderRadius: 7,
		backgroundColor: '#AD7C00',
	},
	radioLabel: {
		fontSize: 18,
		color: '#444',
		fontFamily: 'System',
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
