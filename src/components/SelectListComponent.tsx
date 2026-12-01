
import { Href, RelativePathString, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { type ListItem } from '../constants/religions';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setReligion, setPartnerReligion, setUserReligionSelected } from '../store/slices/userSlice';


const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
		alignItems: 'flex-start',
		paddingTop: 60,
		paddingHorizontal: 20,
	},
	title: {
		fontSize: 28,
		fontWeight: '700',
		fontFamily: 'System',
	},
	subtitle: {
		fontSize: 16,
		color: '#222',
		textAlign: 'center',
		marginBottom: 32,
		fontFamily: 'System',
	},
	optionsContainer: {
		width: '100%',
		gap: 18,
	},
	card: {
		backgroundColor: '#f7f7f7',
		borderRadius: 12,
		paddingVertical: 24,
		paddingHorizontal: 18,
		alignItems: 'center',
		marginBottom: 12,
		flexDirection: 'row',
		gap: 18,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.08,
		shadowRadius: 4,
		elevation: 2,
	},
	icon: {
		width: 40,
		height: 40,
		marginRight: 16,
		resizeMode: 'contain',
	},
	cardLabel: {
		fontSize: 20,
		fontWeight: '600',
		color: '#222',
		fontFamily: 'System',
	},
});

type SelectListProps = {
	title: string;
	list: ListItem[];
	nextScreen?: string;
	nextTitle?: string;
	isReligionSelection?: boolean;
	isPartnerSelection?: boolean;
};

const SelectList: React.FC<SelectListProps> = ({ title, list, nextScreen, nextTitle, isReligionSelection = false, isPartnerSelection = false }) => {
	const [selected, setSelected] = useState<string | null>(null);
	const router = useRouter();
	const dispatch = useAppDispatch();

	const handleSelect = (key: string) => {
		setSelected(key);

		// Dispatch religion to Redux store if this is a religion selection
		if (isReligionSelection) {
			if (isPartnerSelection) {
				dispatch(setPartnerReligion(key));
			} else {
				dispatch(setReligion(key));
			}
		}

		let route = null;
		let navigationObj: Href | undefined;

		if (nextScreen === 'SelectReligion') {
			// Always navigate to partner religion selection
			navigationObj = {
				pathname: `/screens/SelectReligion` as RelativePathString,
				params: { isPartner: 'true' },
			};
		} else if (nextScreen === 'SelectEvent') {
			console.log('Navigating to select-event with religion param:', key);
			navigationObj = {
				pathname: `/screens/SelectEvent` as RelativePathString,
				params: { religion: key }
			}
		} else if (nextScreen) {
			console.log('Navigating to nextScreen:', nextScreen);
			route = `/screens/${nextScreen}`;
		}
		setTimeout(() => {
			// const route = `../../app/screens/${nextScreen?.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/,'')}`;
			
			console.log('With route:', route);
			if (route) {
				router.push(route as RelativePathString);
			} else if (navigationObj) {
				router.push(navigationObj);
			}
		}, 150);
	};

	return (
		<View style={styles.container}>
			<Text style={styles.title}>{title}</Text>
			<Text style={styles.subtitle}>Choose one option</Text>
			<View style={styles.optionsContainer}>
				{list.map((item) => (
					<TouchableOpacity
						key={item.key}
						style={[
							styles.card,
							selected === item.key && { borderColor: '#AD7C00', borderWidth: 2 },
						]}
						activeOpacity={0.8}
						onPress={() => handleSelect(item.key)}
					>
						<Image source={item.icon} style={styles.icon} />
						<Text style={styles.cardLabel}>{item.label}</Text>
					</TouchableOpacity>
				))}
			</View>
		</View>
	);
};

export default SelectList;