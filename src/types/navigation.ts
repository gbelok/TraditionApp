import { StackScreenProps } from "@react-navigation/stack";

// Define your navigation param types
export type RootStackParamList = {
  StartScreen: undefined;
  SelectEvent: { religion: string };
  SelectGuest: undefined;
  SelectReligion: undefined;
};

export type StartScreenProps = StackScreenProps<RootStackParamList, 'StartScreen'>;
export type SelectGuestProps = StackScreenProps<RootStackParamList, 'SelectGuest'>;
export type SelectReligionProps = StackScreenProps<RootStackParamList, 'SelectReligion'>;
export type SelectEventProps = StackScreenProps<RootStackParamList, 'SelectEvent'>;