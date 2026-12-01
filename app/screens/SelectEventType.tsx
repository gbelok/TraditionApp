import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppDispatch } from '../../src/store/hooks';
import { setEventType } from '../../src/store/slices/userSlice';

const EVENT_TYPES = [
  { key: 'wedding', label: 'Wedding' },
  { key: 'mitzvah', label: 'Bar/Bat/Bnei Mitzvah' },
  { key: 'birth', label: 'Birth Ceremony' },
  { key: 'coming_of_age', label: 'Coming of Age' },
  { key: 'other', label: 'Other' },
];

const ICON = require('../../assets/images/circle-icon.png');

export default function SelectEventType() {
  const dispatch = useAppDispatch();
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (key: string) => {
    setSelected(key);
    dispatch(setEventType(key));

    setTimeout(() => {
      router.push('/screens/SelectReligion');
    }, 150);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What are you planning?</Text>
      <Text style={styles.subtitle}>Choose one option</Text>
      <View style={styles.optionsContainer}>
        {EVENT_TYPES.map(event => (
          <TouchableOpacity
            key={event.key}
            style={[styles.card, selected === event.key && styles.cardSelected]}
            activeOpacity={0.8}
            onPress={() => handleSelect(event.key)}
          >
            <Image source={ICON} style={styles.icon} />
            <Text style={styles.cardLabel}>{event.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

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
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
    color: '#222',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginBottom: 32,
  },
  optionsContainer: {
    width: '100%',
    gap: 14,
  },
  card: {
    backgroundColor: '#f7f7f7',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#AD7C00',
  },
  icon: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  cardLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: '#222',
  },
});
