import React from 'react';
import SelectList from '../../src/components/SelectListComponent';
import { screens } from '../../src/constants/screens';

const guestList = [
	{
		key: 'guest',
		label: 'Guest of Honor',
		icon: require('../../assets/images/circle-icon.png'),
	},
	{
		key: 'vendor',
		label: 'Vendor',
		icon: require('../../assets/images/circle-icon.png'),
	},
];

export default function SelectGuest() {
	return (
		<SelectList
			title={screens.SelectGuest.title}
			list={guestList}
			nextScreen={screens.SelectReligion.name}
			nextTitle={screens.SelectReligion.title}
		/>
	);
}

