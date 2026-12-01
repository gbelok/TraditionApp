import { router } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// Type your screen component
// type NavigationProp = StackNavigationProp<RootStackParamList>;

export default function StartScreen() {
    // const navigation = useNavigation<NavigationProp>();
	return (
        <View style={styles.container}>
            <Image
            source={require('../../assets/images/fervent_start.png')}
            style={styles.image}
            resizeMode="contain"
            />
            <Text style={styles.title}>Fervent Events</Text>
            <Text style={styles.subtitle}>
            Experience the modern journey of tradition.
            </Text>
            <View style={styles.pagination}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
            </View>
			<TouchableOpacity
				style={styles.button}
				onPress={() => router.push('/screens/SelectEventType')}
			>
				<Text style={styles.buttonText}>Start</Text>
			</TouchableOpacity>
        </View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
		alignItems: 'center',
		justifyContent: 'flex-start',
		paddingTop: 60,
		paddingHorizontal: 20,
	},
	image: {
		width: 400,
		height: 400,
		marginBottom: 0,
	},
	title: {
		fontSize: 32,
		fontWeight: '700',
		letterSpacing: 2,
		marginBottom: 12,
		fontFamily: 'System',
	},
	subtitle: {
		fontSize: 16,
		color: '#222',
		textAlign: 'center',
		marginBottom: 32,
		fontFamily: 'System',
	},
	pagination: {
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 32,
	},
	dot: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: '#ccc',
		marginHorizontal: 4,
	},
	activeDot: {
		backgroundColor: '#b3861b',
	},
	button: {
		backgroundColor: '#b3861b',
		paddingVertical: 14,
		paddingHorizontal: 32,
		borderRadius: 2,
		width: '100%',
		alignItems: 'center',
		marginTop: 8,
	},
	buttonText: {
		color: '#fff',
		fontSize: 18,
		fontWeight: '600',
		fontFamily: 'System',
	},
});
