import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getAllTasksForCouple } from '../../src/constants/tasks';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { setAttendees, setEventDate, setLocation, toggleTask } from '../../src/store/slices/userSlice';

export default function EventDashboard() {
    const dispatch = useAppDispatch();
    const selectedTasks = useAppSelector(state => state.user.selectedTasks);
    const eventDate = useAppSelector(state => state.user.eventDate);
    const attendees = useAppSelector(state => state.user.attendees);
    const budget = useAppSelector(state => state.user.budget);
    const location = useAppSelector(state => state.user.location);
    const religion = useAppSelector(state => state.user.religion);
    const partnerReligion = useAppSelector(state => state.user.partnerReligion);
    const [modalVisible, setModalVisible] = useState(false);

    // Get tasks based on both partners' religions
    const allTasks = useMemo(
        () => getAllTasksForCouple(religion, partnerReligion),
        [religion, partnerReligion]
    );
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showGuestsModal, setShowGuestsModal] = useState(false);
    const [sheetsUrl, setSheetsUrl] = useState('');
    const [manualGuestCount, setManualGuestCount] = useState('');
    const [isLoadingSheets, setIsLoadingSheets] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [locationInput, setLocationInput] = useState('');
    const [cateringSteps, setCateringSteps] = useState({
        initialMeeting: false,
        catererSelected: false,
        menuSelected: false,
    });

    const cateringTasks = ['Catering', 'Kosher Catering', 'Halal Catering', 'Catering (Vegetarian)'];

    const toggleCateringStep = (step: keyof typeof cateringSteps) => {
        setCateringSteps(prev => ({ ...prev, [step]: !prev[step] }));
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        if (selectedDate && event.type !== 'dismissed') {
            dispatch(setEventDate(selectedDate.toISOString()));
        }
    };

    const handleManualGuestCount = () => {
        const count = parseInt(manualGuestCount, 10);
        if (!isNaN(count) && count >= 0) {
            dispatch(setAttendees(count));
            setShowGuestsModal(false);
            setManualGuestCount('');
        }
    };

    const handleSaveLocation = () => {
        if (locationInput.trim()) {
            dispatch(setLocation(locationInput.trim()));
        }
        setShowLocationModal(false);
        setLocationInput('');
    };

    const handleConnectGoogleSheets = async () => {
        if (!sheetsUrl) return;

        // Extract spreadsheet ID from URL
        const match = sheetsUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        if (!match) {
            alert('Invalid Google Sheets URL');
            return;
        }

        setIsLoadingSheets(true);
        try {
            // For now, open the sheet in browser - full integration requires OAuth
            await Linking.openURL(sheetsUrl);
            alert('To fully connect Google Sheets, you\'ll need to manually enter the guest count for now. Full integration coming soon!');
        } catch (error) {
            alert('Could not open Google Sheets');
        } finally {
            setIsLoadingSheets(false);
        }
    };

    const handleTaskPress = (task: string) => {
        const vendorTasks = ['Florist', 'Decorations', 'Photographer', 'Videographer', 'DJ', 'Band', 'Music & Choir'];

        if (task === 'Ketubah Artists') {
            router.push('/screens/KetubahArtists');
        } else if (task === 'Wedding Schedule') {
            router.push('/screens/JewishWeddingSchedule');
        } else if (cateringTasks.includes(task)) {
            router.push(`/screens/CateringPlanner?vendorType=${encodeURIComponent(task)}`);
        } else if (vendorTasks.includes(task)) {
            router.push(`/screens/VendorGallery?vendorType=${task}`);
        } else if (task === 'Invitations or Save the Dates') {
            router.push('/screens/Invitations');
        }
    };

    // Calculate days until event
    const daysUntilEvent = eventDate
        ? Math.max(0, Math.ceil((new Date(eventDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
        : null;

    // Format budget for display
    const formatBudget = (amount: number | null) => {
        if (amount === null) return '--';
        if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
        return `$${amount}`;
    };

    // Get only the tasks that are selected (value is true)
    const activeTasks = Object.entries(selectedTasks)
        .filter(([_, isSelected]) => isSelected)
        .map(([taskName, _]) => taskName);

    // Get unselected tasks based on religion
    const unselectedTasks = allTasks.filter(task => !selectedTasks[task]);

    // Format the date for display
    const formattedDate = eventDate
        ? new Date(eventDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })
        : 'Date TBD';

    const handleAddTask = (task: string) => {
        dispatch(toggleTask(task));
        setModalVisible(false);
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                <View style={styles.circlesContainer}>
                    <TouchableOpacity style={styles.circleWrapper} onPress={() => setShowDatePicker(true)}>
                        <View style={styles.circle}>
                            <Text style={styles.circleValue}>
                                {daysUntilEvent !== null ? daysUntilEvent : '--'}
                            </Text>
                        </View>
                        <Text style={styles.circleLabel}>Days</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.circleWrapper} onPress={() => setShowGuestsModal(true)}>
                        <View style={styles.circle}>
                            <Text style={styles.circleValue}>
                                {attendees !== null ? attendees : '--'}
                            </Text>
                        </View>
                        <Text style={styles.circleLabel}>Guests</Text>
                    </TouchableOpacity>
                    <View style={styles.circleWrapper}>
                        <View style={styles.circle}>
                            <Text style={styles.circleValueSmall}>
                                {formatBudget(budget)}
                            </Text>
                        </View>
                        <Text style={styles.circleLabel}>Budget</Text>
                    </View>
                    <View style={styles.circleWrapper}>
                        <View style={styles.circle}>
                            <Text style={styles.circleValue}>
                                {activeTasks.length}
                            </Text>
                        </View>
                        <Text style={styles.circleLabel}>Tasks</Text>
                    </View>
                </View>

                <View style={styles.header}>
                    <Text style={styles.title}>Wedding{'\n'}of{'\n'}Gaby & Ronen</Text>
                    <Text style={styles.dateSubtitle}>{formattedDate}</Text>
                    <TouchableOpacity onPress={() => setShowLocationModal(true)}>
                        <Text style={styles.locationText}>
                            {location || 'Tap to add location'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {activeTasks.map((task) => (
                    <View key={task} style={styles.taskContainer}>
                        {cateringTasks.includes(task) ? (
                            <View style={styles.cateringCard}>
                                <TouchableOpacity onPress={() => handleTaskPress(task)} activeOpacity={0.7}>
                                    <Text style={styles.buttonText}>{task}</Text>
                                </TouchableOpacity>
                                <View style={styles.cateringSteps}>
                                    {([
                                        { key: 'initialMeeting', label: 'Initial Meeting' },
                                        { key: 'catererSelected', label: 'Caterer Selected' },
                                        { key: 'menuSelected', label: 'Menu Selected' },
                                    ] as const).map(step => (
                                        <TouchableOpacity
                                            key={step.key}
                                            style={styles.cateringStep}
                                            onPress={() => toggleCateringStep(step.key)}
                                        >
                                            <View style={[styles.stepCircle, cateringSteps[step.key] && styles.stepCircleDone]}>
                                                {cateringSteps[step.key] && <Text style={styles.stepCheckmark}>✓</Text>}
                                            </View>
                                            <Text style={[styles.stepLabel, cateringSteps[step.key] && styles.stepLabelDone]}>
                                                {step.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.button} onPress={() => handleTaskPress(task)}>
                                <Text style={styles.buttonText}>{task}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ))}
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Text style={styles.addButtonText}>+ Add New Task</Text>
                </TouchableOpacity>
            </ScrollView>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Task</Text>
                        <ScrollView style={styles.modalScrollView}>
                            {unselectedTasks.map((task) => (
                                <TouchableOpacity
                                    key={task}
                                    style={styles.modalTask}
                                    onPress={() => handleAddTask(task)}
                                >
                                    <Text style={styles.modalTaskText}>{task}</Text>
                                </TouchableOpacity>
                            ))}
                            {unselectedTasks.length === 0 && (
                                <Text style={styles.noTasksText}>All tasks have been added!</Text>
                            )}
                        </ScrollView>
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.closeButtonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={eventDate ? new Date(eventDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                />
            )}

            {showDatePicker && Platform.OS === 'ios' && (
                <Modal transparent animationType="slide">
                    <View style={styles.datePickerModal}>
                        <View style={styles.datePickerContainer}>
                            <View style={styles.datePickerHeader}>
                                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                    <Text style={styles.datePickerCancel}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                    <Text style={styles.datePickerDone}>Done</Text>
                                </TouchableOpacity>
                            </View>
                            <DateTimePicker
                                value={eventDate ? new Date(eventDate) : new Date()}
                                mode="date"
                                display="spinner"
                                onChange={handleDateChange}
                                minimumDate={new Date()}
                            />
                        </View>
                    </View>
                </Modal>
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={showGuestsModal}
                onRequestClose={() => setShowGuestsModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.guestsModalContent}>
                        <Text style={styles.modalTitle}>Guest Count</Text>

                        <Text style={styles.guestsLabel}>Enter manually</Text>
                        <View style={styles.guestsInputRow}>
                            <TextInput
                                style={styles.guestsInput}
                                placeholder="Number of guests"
                                keyboardType="number-pad"
                                value={manualGuestCount}
                                onChangeText={setManualGuestCount}
                            />
                            <TouchableOpacity style={styles.guestsInputButton} onPress={handleManualGuestCount}>
                                <Text style={styles.guestsInputButtonText}>Set</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <Text style={styles.guestsLabel}>Connect to Google Sheets</Text>
                        <TextInput
                            style={styles.sheetsInput}
                            placeholder="Paste Google Sheets URL"
                            value={sheetsUrl}
                            onChangeText={setSheetsUrl}
                            autoCapitalize="none"
                        />
                        <TouchableOpacity
                            style={styles.connectButton}
                            onPress={handleConnectGoogleSheets}
                            disabled={isLoadingSheets}
                        >
                            {isLoadingSheets ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.connectButtonText}>Connect Google Sheets</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setShowGuestsModal(false)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal
                animationType="slide"
                transparent={true}
                visible={showLocationModal}
                onRequestClose={() => setShowLocationModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.locationModalContent}>
                        <Text style={styles.modalTitle}>Event Location</Text>
                        <TextInput
                            style={styles.locationInput}
                            placeholder="Enter venue or address"
                            value={locationInput}
                            onChangeText={setLocationInput}
                            autoFocus
                        />
                        <TouchableOpacity style={styles.saveLocationButton} onPress={handleSaveLocation}>
                            <Text style={styles.saveLocationButtonText}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setShowLocationModal(false)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        paddingTop: 20,
    },
    header: {
        width: '100%',
        alignItems: 'center',
        position: 'relative',
        marginBottom: 20,
    },
    title: {
        fontSize: 36,
        fontWeight: '300',
        textAlign: 'center',
        marginBottom: 8,
        fontFamily: Platform.OS === 'ios' ? 'Snell Roundhand' : 'serif',
        fontStyle: 'italic',
    },
    dateSubtitle: {
        fontSize: 18,
        color: '#666',
        textAlign: 'center',
        marginBottom: 8,
    },
    locationText: {
        fontSize: 16,
        color: '#AD7C00',
        textAlign: 'center',
        marginBottom: 12,
    },
    locationModalContent: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        width: '85%',
    },
    locationInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        marginBottom: 16,
    },
    saveLocationButton: {
        backgroundColor: '#AD7C00',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    saveLocationButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    circlesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    circleWrapper: {
        alignItems: 'center',
        marginHorizontal: 8,
    },
    circle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#AD7C00',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 2,
        borderColor: '#fff',
    },
    circleValue: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    circleValueSmall: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    circleLabel: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    scrollView: {
        width: '100%',
    },
    scrollContent: {
        alignItems: 'center',
        paddingBottom: 40,
    },
    taskContainer: {
        width: '90%',
        position: 'relative',
        marginBottom: 24,
    },
    button: {
        backgroundColor: '#AD7C00',
        borderRadius: 20,
        width: '100%',
        paddingVertical: 80,
        alignItems: 'center',
    },
    cateringCard: {
        backgroundColor: '#AD7C00',
        borderRadius: 20,
        width: '100%',
        paddingVertical: 24,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    cateringSteps: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 16,
        gap: 8,
    },
    cateringStep: {
        flex: 1,
        alignItems: 'center',
        gap: 6,
    },
    stepCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepCircleDone: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    stepCheckmark: {
        color: '#AD7C00',
        fontSize: 14,
        fontWeight: '700',
    },
    stepLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 10,
        fontWeight: '600',
        textAlign: 'center',
    },
    stepLabelDone: {
        color: '#fff',
    },
    buttonText: {
        color: '#000',
        fontSize: 22,
        fontWeight: '500',
    },
    addButton: {
        backgroundColor: '#D6BF87',
        borderRadius: 20,
        width: '25%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 0,
    },
    addButtonText: {
        color: '#000',
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        width: '85%',
        maxHeight: '70%',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    modalScrollView: {
        maxHeight: 400,
    },
    modalTask: {
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    modalTaskText: {
        fontSize: 18,
        color: '#222',
    },
    noTasksText: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginVertical: 20,
    },
    closeButton: {
        backgroundColor: '#AD7C00',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 16,
    },
    closeButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    datePickerModal: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    datePickerContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
    },
    datePickerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    datePickerCancel: {
        fontSize: 16,
        color: '#666',
    },
    datePickerDone: {
        fontSize: 16,
        color: '#AD7C00',
        fontWeight: '600',
    },
    guestsModalContent: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        width: '85%',
    },
    guestsLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    guestsInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    guestsInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        marginRight: 8,
    },
    guestsInputButton: {
        backgroundColor: '#AD7C00',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    guestsInputButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 16,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#ddd',
    },
    dividerText: {
        marginHorizontal: 12,
        color: '#999',
        fontSize: 14,
    },
    sheetsInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        marginBottom: 12,
    },
    connectButton: {
        backgroundColor: '#4285F4',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    connectButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#666',
        fontSize: 16,
    },
});