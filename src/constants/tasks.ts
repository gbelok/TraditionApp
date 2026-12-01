// src/constants/tasks.ts
import { ReligionType } from './religions';

// Judaism-specific tasks
export const JUDAISM_TASKS = [
	'Rabbi/Officiant',
	'Aufruf',
	'Ketubah Artists',
	'Chuppah',
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Kosher Catering',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Hora & Chair Rental',
	'Other',
];

// Hinduism-specific tasks
export const HINDUISM_TASKS = [
	'Pandit/Priest',
	'Mandap',
	'Haldi Setup & Schedule',
	'Mehndi Setup & Schedule',
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Catering (Vegetarian)',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Sangeet Entertainment',
	'Other',
];

// Christianity-specific tasks
export const CHRISTIANITY_TASKS = [
	'Pastor/Priest/Minister',
	'Church/Venue Booking',
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Catering',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Music & Choir',
	'Other',
];

// Islam-specific tasks
export const ISLAM_TASKS = [
	'Imam/Officiant',
	'Nikah Ceremony Setup',
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Halal Catering',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Mehndi Setup & Schedule',
	'Other',
];

// Default/Non-religious tasks
export const DEFAULT_TASKS = [
	'Officiant',
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Catering',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Other',
];

// Get tasks based on religion
export const getTasksForReligion = (religion: string): string[] => {
	switch (religion) {
		case ReligionType.Judaism:
			return JUDAISM_TASKS;
		case ReligionType.Hinduism:
			return HINDUISM_TASKS;
		case ReligionType.Christianity:
			return CHRISTIANITY_TASKS;
		case ReligionType.Islam:
			return ISLAM_TASKS;
		case ReligionType.None:
		default:
			return DEFAULT_TASKS;
	}
};

// Get religion display name
export const getReligionDisplayName = (religion: string): string => {
	switch (religion) {
		case ReligionType.Judaism:
			return 'Jewish';
		case ReligionType.Hinduism:
			return 'Hindu';
		case ReligionType.Christianity:
			return 'Christian';
		case ReligionType.Islam:
			return 'Islamic';
		case ReligionType.None:
			return 'General';
		default:
			return 'General';
	}
};

// Shared tasks that appear in multiple religions (to avoid duplicates in mixed-religion view)
const SHARED_TASKS = [
	'Wedding Schedule',
	'Invitations or Save the Dates',
	'Florist',
	'Decorations',
	'Website',
	'Seating Chart',
	'Other',
];

// Get unique tasks for a religion (excluding shared tasks)
export const getUniqueTasks = (religion: string): string[] => {
	const allTasks = getTasksForReligion(religion);
	return allTasks.filter(task => !SHARED_TASKS.includes(task));
};

// Get tasks organized by section for mixed-religion couples
export interface TaskSection {
	title: string;
	tasks: string[];
}

export const getTaskSections = (
	religion1: string | null,
	religion2: string | null
): TaskSection[] => {
	// If same religion or only one religion, return single section
	if (!religion1 || !religion2 || religion1 === religion2) {
		const religion = religion1 || religion2 || ReligionType.None;
		return [{
			title: 'Tasks',
			tasks: getTasksForReligion(religion),
		}];
	}

	// Different religions - create separate sections
	const sections: TaskSection[] = [];

	// Partner 1's unique tasks
	const religion1Unique = getUniqueTasks(religion1);
	if (religion1Unique.length > 0) {
		sections.push({
			title: `${getReligionDisplayName(religion1)} Traditions`,
			tasks: religion1Unique,
		});
	}

	// Partner 2's unique tasks
	const religion2Unique = getUniqueTasks(religion2);
	if (religion2Unique.length > 0) {
		sections.push({
			title: `${getReligionDisplayName(religion2)} Traditions`,
			tasks: religion2Unique,
		});
	}

	// Shared tasks
	sections.push({
		title: 'Shared Tasks',
		tasks: SHARED_TASKS,
	});

	return sections;
};

// Get all tasks for mixed-religion couples (flat list for EventDashboard)
export const getAllTasksForCouple = (
	religion1: string | null,
	religion2: string | null
): string[] => {
	const sections = getTaskSections(religion1, religion2);
	return sections.flatMap(section => section.tasks);
};

// Legacy export for backwards compatibility
export const MAIN_TASKS = DEFAULT_TASKS;
