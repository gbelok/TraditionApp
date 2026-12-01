import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import SelectList from '../../src/components/SelectListComponent';
import { featureFlags } from '../../src/config/featureFlags';
import { christianEventList, hinduEventList, jewishEventList, muslimEventList } from '../../src/constants/events';
import { ReligionType } from '../../src/constants/religions';
import { screens } from '../../src/constants/screens';
import { ListItem } from '../../src/types/screenTypes';

type SelectEventProps = {
    religion: string;
};

const SelectEvent: React.FC<SelectEventProps> = () => {
    const { religion } = useLocalSearchParams<{ religion: string }>();
    const router = useRouter();

    // Redirect if event selection is disabled
    useEffect(() => {
        if (!featureFlags.enableEventSelection) {
            console.log('Event selection is disabled, redirecting to SelectReligion');
            router.replace('/screens/SelectReligion');
        }
    }, [router]);

    // Return early if feature is disabled (will redirect via useEffect)
    if (!featureFlags.enableEventSelection) {
        return null;
    }

    let eventList: ListItem[];

    if (religion === ReligionType.Judaism) {
        console.log('Religion is Judaism');
        eventList = jewishEventList;
    } else if (religion === ReligionType.Hinduism) {
        eventList = hinduEventList;
    } else if (religion === ReligionType.Christianity) {
        eventList = christianEventList;
    } else if (religion === ReligionType.Islam) {
        eventList = muslimEventList;
    } else {
        // Default to Jewish events if religion is not recognized
        eventList = jewishEventList;
        console.warn(`Unrecognized religion: ${religion}. Defaulting to Jewish events.`);
    }
	return (
		<SelectList
			title={screens.SelectEvent.title}
			list={eventList}
		/>
	);
};

export default SelectEvent;
