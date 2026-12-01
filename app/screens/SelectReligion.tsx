
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import SelectList from '../../src/components/SelectListComponent';
import { religions } from '../../src/constants/religions';
import { screens } from '../../src/constants/screens';
import { useAppSelector } from '../../src/store/hooks';


const SelectReligion: React.FC = () => {
    const { isPartner } = useLocalSearchParams();
    const eventType = useAppSelector(state => state.user.eventType);

    const isPartnerSelection = isPartner === 'true';
    const isWedding = eventType === 'wedding';

    const title = isPartnerSelection
        ? `Select Your Partner's Religion`
        : screens.SelectReligion.title;

    let nextScreen: string;
    if (isPartnerSelection) {
        // Partner religion always goes to date selection
        nextScreen = screens.SelectDate.name;
    } else if (isWedding) {
        // Wedding: ask for partner religion next
        nextScreen = screens.SelectReligion.name;
    } else {
        // Non-wedding: skip partner religion, go straight to date
        nextScreen = screens.SelectDate.name;
    }

	return (
		<SelectList
            title={title}
            list={religions}
            nextScreen={nextScreen}
            isReligionSelection={true}
            isPartnerSelection={isPartnerSelection}
        />
    );
};
export default SelectReligion;
