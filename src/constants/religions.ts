

export type ListItem = {
    key: string;
    label: string;
    icon: any;
};

export enum ReligionType {
    Judaism = 'judaism',
    Hinduism = 'hinduism',
    Christianity = 'christianity',
    Islam = 'islam',
    None = 'none',
}

export const religions: ListItem[] = [
    {
        key: 'judaism',
        label: 'Judaism',
        icon: require('../../assets/images/circle-icon.png'),
    },
    {
        key: 'hinduism',
        label: 'Hinduism',
        icon: require('../../assets/images/circle-icon.png'),
    },
    {
        key: 'christianity',
        label: 'Christianity',
        icon: require('../../assets/images/circle-icon.png'),
    },
    {
        key: 'islam',
        label: 'Islam',
        icon: require('../../assets/images/circle-icon.png'),
    },
    {
        key: 'none',
        label: 'None',
        icon: require('../../assets/images/circle-icon.png'),
    },
];