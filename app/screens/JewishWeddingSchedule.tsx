import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ReligionType } from '../../src/constants/religions';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { setEventDate } from '../../src/store/slices/userSlice';

interface Ritual {
  id: string;
  name: string;
  hebrewName: string;
  description: string;
  time: Date | null;
  notes: string;
  isCustom?: boolean;
}

const CHRISTIAN_RITUALS: Ritual[] = [
  { id: 'c_processional', name: 'Processional', hebrewName: '', description: 'Wedding party and bride walk down the aisle.', time: null, notes: '' },
  { id: 'c_opening', name: 'Opening Prayer', hebrewName: '', description: 'Officiant opens the ceremony with prayer.', time: null, notes: '' },
  { id: 'c_scripture', name: 'Scripture Reading', hebrewName: '', description: 'Selected readings from scripture by family or friends.', time: null, notes: '' },
  { id: 'c_vows', name: 'Exchange of Vows', hebrewName: '', description: 'Couple recites their wedding vows to each other.', time: null, notes: '' },
  { id: 'c_rings', name: 'Ring Exchange', hebrewName: '', description: 'Exchange and blessing of wedding rings.', time: null, notes: '' },
  { id: 'c_unity', name: 'Unity Ceremony', hebrewName: '', description: 'Optional unity candle, sand, or other symbolic act.', time: null, notes: '' },
  { id: 'c_pronouncement', name: 'Pronouncement', hebrewName: '', description: 'Officiant pronounces the couple married.', time: null, notes: '' },
  { id: 'c_benediction', name: 'Benediction', hebrewName: '', description: 'Closing blessing over the couple.', time: null, notes: '' },
];

const HINDU_RITUALS: Ritual[] = [
  { id: 'h_ganesh', name: 'Ganesh Puja', hebrewName: '', description: 'Prayer to Lord Ganesh to remove obstacles before the ceremony.', time: null, notes: '' },
  { id: 'h_varmala', name: 'Var Mala', hebrewName: '', description: 'Exchange of flower garlands between the couple.', time: null, notes: '' },
  { id: 'h_kanyadaan', name: 'Kanyadaan', hebrewName: '', description: "Father gives away the bride by placing her hand in the groom's.", time: null, notes: '' },
  { id: 'h_havan', name: 'Havan (Sacred Fire)', hebrewName: '', description: 'Sacred fire is lit; couple makes offerings and takes vows.', time: null, notes: '' },
  { id: 'h_saptapadi', name: 'Saptapadi (7 Steps)', hebrewName: '', description: 'Couple takes seven steps together around the sacred fire.', time: null, notes: '' },
  { id: 'h_sindoor', name: 'Sindoor & Mangalsutra', hebrewName: '', description: 'Groom applies sindoor and ties the mangalsutra on the bride.', time: null, notes: '' },
  { id: 'h_ashirvad', name: 'Ashirvad', hebrewName: '', description: 'Elders and guests bestow blessings on the newlyweds.', time: null, notes: '' },
];

const ISLAM_RITUALS: Ritual[] = [
  { id: 'i_fatiha', name: "Recitation of Al-Fatiha", hebrewName: '', description: 'Opening recitation from the Quran.', time: null, notes: '' },
  { id: 'i_khutbah', name: 'Khutbah (Sermon)', hebrewName: '', description: 'Islamic marriage sermon delivered by the imam.', time: null, notes: '' },
  { id: 'i_ijab', name: 'Ijab-Qabool', hebrewName: '', description: 'Offer and acceptance — the bride and groom verbally consent to the marriage.', time: null, notes: '' },
  { id: 'i_mahr', name: 'Mahr', hebrewName: '', description: 'Mandatory gift presented by the groom to the bride.', time: null, notes: '' },
  { id: 'i_signing', name: 'Nikah Contract Signing', hebrewName: '', description: 'Signing of the marriage contract in the presence of witnesses.', time: null, notes: '' },
  { id: 'i_dua', name: "Du'a (Prayer)", hebrewName: '', description: 'Closing prayer for blessings upon the couple.', time: null, notes: '' },
];

function getRitualsForReligion(religion: string | null): Ritual[] {
  switch (religion) {
    case ReligionType.Christianity: return CHRISTIAN_RITUALS.map(r => ({ ...r }));
    case ReligionType.Hinduism: return HINDU_RITUALS.map(r => ({ ...r }));
    case ReligionType.Islam: return ISLAM_RITUALS.map(r => ({ ...r }));
    default: return [];
  }
}

function getReligionLabel(religion: string | null): string {
  switch (religion) {
    case ReligionType.Christianity: return 'Christian Ceremony';
    case ReligionType.Hinduism: return 'Hindu Ceremony';
    case ReligionType.Islam: return 'Islamic Ceremony';
    case ReligionType.Judaism: return 'Jewish Ceremony';
    default: return 'Ceremony';
  }
}

const INITIAL_RITUALS: Ritual[] = [
  {
    id: 'tisch',
    name: 'Tisch',
    hebrewName: 'טיש',
    description: "Men's pre-ceremony gathering — Torah discussion, songs, and celebration led by the groom.",
    time: null,
    notes: '',
  },
  {
    id: 'bedeken',
    name: 'Bedeken',
    hebrewName: 'בדקן',
    description: 'Veiling ceremony — the groom covers the bride\'s face with her veil before the chuppah.',
    time: null,
    notes: '',
  },
  {
    id: 'ketubah_signing',
    name: 'Ketubah Signing',
    hebrewName: 'חתימת הכתובה',
    description: 'Signing of the Jewish marriage contract in the presence of two witnesses.',
    time: null,
    notes: '',
  },
  {
    id: 'chuppah',
    name: 'Chuppah Ceremony',
    hebrewName: 'חופה',
    description: 'The main wedding ceremony conducted under the wedding canopy.',
    time: null,
    notes: '',
  },
  {
    id: 'hakafot',
    name: 'Hakafot (7 Circles)',
    hebrewName: 'הקפות',
    description: 'The bride (and sometimes both partners) circles the groom seven times under the chuppah.',
    time: null,
    notes: '',
  },
  {
    id: 'erusin',
    name: 'Erusin Blessings',
    hebrewName: 'ברכות אירוסין',
    description: 'Betrothal blessings recited over wine, sanctifying the marriage bond.',
    time: null,
    notes: '',
  },
  {
    id: 'rings',
    name: 'Rings / Kidushin',
    hebrewName: 'קידושין',
    description: 'The groom places a plain gold ring on the bride\'s finger and recites the marriage declaration.',
    time: null,
    notes: '',
  },
  {
    id: 'ketubah_reading',
    name: 'Ketubah Reading',
    hebrewName: 'קריאת הכתובה',
    description: 'Public reading of the ketubah aloud to the assembled guests.',
    time: null,
    notes: '',
  },
  {
    id: 'birkat_hakohanim',
    name: 'Birkat Hakohanim',
    hebrewName: 'ברכת כהנים',
    description: 'The Priestly Blessing, traditionally recited by Kohanim over the couple.',
    time: null,
    notes: '',
  },
  {
    id: 'sheva_brachot',
    name: 'Sheva Brachot',
    hebrewName: 'שבע ברכות',
    description: 'The Seven Blessings recited over wine, celebrating the union of the couple.',
    time: null,
    notes: '',
  },
  {
    id: 'civil',
    name: 'Civil Pronouncement',
    hebrewName: 'הכרזה אזרחית',
    description: 'Legal declaration of marriage by the officiant, recognized by civil law.',
    time: null,
    notes: '',
  },
  {
    id: 'glass',
    name: 'Breaking the Glass',
    hebrewName: 'שבירת הכוס',
    description: 'The groom shatters a glass underfoot — a symbol of the destruction of the Temple and the bittersweet nature of joy.',
    time: null,
    notes: '',
  },
];

let customCounter = 0;

export default function JewishWeddingSchedule() {
  const dispatch = useAppDispatch();
  const eventDate = useAppSelector(state => state.user.eventDate);
  const religion = useAppSelector(state => state.user.religion);
  const partnerReligion = useAppSelector(state => state.user.partnerReligion);

  const hasPartnerSection = partnerReligion && partnerReligion !== ReligionType.Judaism && partnerReligion !== ReligionType.None;

  const [rituals, setRituals] = useState<Ritual[]>(INITIAL_RITUALS);
  const [partnerRituals, setPartnerRituals] = useState<Ritual[]>(() => getRitualsForReligion(partnerReligion));
  const [editingTimeFor, setEditingTimeFor] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<'main' | 'partner'>('main');
  const [tempTime, setTempTime] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ketubahSigners, setKetubahSigners] = useState<string[]>(['', '']);
  const [shevaBrachotReciters, setShevaBrachotReciters] = useState(
    Array.from({ length: 7 }, () => ({ english: '', hebrew: '' }))
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [chuppahHeirlooms, setChuppahHeirlooms] = useState<string[]>(['']);
  const [aisleSongs, setAisleSongs] = useState<string[]>(['']);
  const [chuppahSongs, setChuppahSongs] = useState<string[]>(['']);
  const [chuppahGuests, setChuppahGuests] = useState<string[]>(['']);

  const addChuppahHeirloom = () => setChuppahHeirlooms(prev => [...prev, '']);
  const updateChuppahHeirloom = (i: number, v: string) =>
    setChuppahHeirlooms(prev => prev.map((x, idx) => (idx === i ? v : x)));

  const addAisleSong = () => setAisleSongs(prev => [...prev, '']);
  const updateAisleSong = (i: number, v: string) =>
    setAisleSongs(prev => prev.map((x, idx) => (idx === i ? v : x)));

  const addChuppahSong = () => setChuppahSongs(prev => [...prev, '']);
  const updateChuppahSong = (i: number, v: string) =>
    setChuppahSongs(prev => prev.map((x, idx) => (idx === i ? v : x)));

  const addChuppahGuest = () => setChuppahGuests(prev => [...prev, '']);
  const updateChuppahGuest = (i: number, v: string) =>
    setChuppahGuests(prev => prev.map((x, idx) => (idx === i ? v : x)));

  const addKetubahSigner = () => setKetubahSigners(prev => [...prev, '']);
  const updateKetubahSigner = (index: number, value: string) => {
    setKetubahSigners(prev => prev.map((s, i) => (i === index ? value : s)));
  };
  const updateShevaBrachotReciter = (index: number, field: 'english' | 'hebrew', value: string) => {
    setShevaBrachotReciters(prev =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );
  };

  const updateRitual = (id: string, changes: Partial<Ritual>) => {
    setRituals(prev => prev.map(r => (r.id === id ? { ...r, ...changes } : r)));
  };

  const updatePartnerRitual = (id: string, changes: Partial<Ritual>) => {
    setPartnerRituals(prev => prev.map(r => (r.id === id ? { ...r, ...changes } : r)));
  };

  const deleteRitual = (id: string) => {
    setRituals(prev => prev.filter(r => r.id !== id));
    setConfirmDeleteId(null);
  };

  const deletePartnerRitual = (id: string) => {
    setPartnerRituals(prev => prev.filter(r => r.id !== id));
    setConfirmDeleteId(null);
  };

  const addCustomRitual = () => {
    customCounter += 1;
    const newRitual: Ritual = {
      id: `custom_${customCounter}_${Date.now()}`,
      name: '',
      hebrewName: '',
      description: '',
      time: null,
      notes: '',
      isCustom: true,
    };
    setRituals(prev => [...prev, newRitual]);
  };

  const openTimePicker = (ritual: Ritual, section: 'main' | 'partner' = 'main') => {
    setTempTime(ritual.time ?? new Date());
    setEditingTimeFor(ritual.id);
    setEditingSection(section);
  };

  const confirmTime = () => {
    if (editingTimeFor) {
      if (editingSection === 'partner') {
        updatePartnerRitual(editingTimeFor, { time: tempTime });
      } else {
        updateRitual(editingTimeFor, { time: tempTime });
      }
    }
    setEditingTimeFor(null);
  };

  const clearTime = (id: string, section: 'main' | 'partner' = 'main') => {
    if (section === 'partner') updatePartnerRitual(id, { time: null });
    else updateRitual(id, { time: null });
  };

  const handleDateChange = (_: any, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) dispatch(setEventDate(date.toISOString()));
  };

  const formattedDate = eventDate
    ? new Date(eventDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    : null;

  const formatTime = (date: Date | null): string => {
    if (!date) return 'Set time';
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const handleSave = () => {
    // TODO: persist to store/API
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wedding Schedule</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Wedding Date */}
        <TouchableOpacity style={styles.dateCard} onPress={() => setShowDatePicker(true)}>
          <View>
            <Text style={styles.dateLabel}>Wedding Day</Text>
            <Text style={styles.dateValue}>{formattedDate ?? 'Tap to set date'}</Text>
          </View>
          <Text style={styles.dateEdit}>✎</Text>
        </TouchableOpacity>

        <Text style={styles.sectionHeader}>{getReligionLabel(religion ?? ReligionType.Judaism)}</Text>

        {rituals.map((ritual, index) => (
          <View key={ritual.id} style={styles.card}>
            {/* Card Header */}
            <View style={styles.cardHeader}>
              <View style={styles.indexBadge}>
                <Text style={styles.indexText}>{index + 1}</Text>
              </View>

              <View style={styles.titleBlock}>
                {ritual.isCustom ? (
                  <TextInput
                    style={styles.customNameInput}
                    placeholder="Part name"
                    placeholderTextColor="#bbb"
                    value={ritual.name}
                    onChangeText={text => updateRitual(ritual.id, { name: text })}
                  />
                ) : (
                  <>
                    <Text style={styles.ritualName}>{ritual.name}</Text>
                    <Text style={styles.hebrewName}>{ritual.hebrewName}</Text>
                  </>
                )}
              </View>

              <TouchableOpacity
                style={[styles.timeButton, ritual.time ? styles.timeButtonSet : null]}
                onPress={() => openTimePicker(ritual)}
              >
                <Text style={[styles.timeButtonText, ritual.time ? styles.timeButtonTextSet : null]}>
                  {formatTime(ritual.time)}
                </Text>
              </TouchableOpacity>

              {/* Delete button */}
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => setConfirmDeleteId(ritual.id)}
              >
                <Text style={styles.deleteButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Description — editable for custom, static for built-in */}
            {ritual.isCustom ? (
              <TextInput
                style={styles.customDescInput}
                placeholder="Description (optional)"
                placeholderTextColor="#bbb"
                value={ritual.description}
                onChangeText={text => updateRitual(ritual.id, { description: text })}
                multiline
              />
            ) : (
              <Text style={styles.description}>{ritual.description}</Text>
            )}

            {ritual.time && (
              <TouchableOpacity onPress={() => clearTime(ritual.id)}>
                <Text style={styles.clearTime}>Clear time</Text>
              </TouchableOpacity>
            )}

            {/* Ketubah signers */}
            {ritual.id === 'ketubah_signing' && (
              <View style={styles.signersSection}>
                <Text style={styles.signersLabel}>Signers</Text>
                {ketubahSigners.map((name, i) => (
                  <TextInput
                    key={i}
                    style={styles.signerInput}
                    placeholder={`Signer ${i + 1} name`}
                    placeholderTextColor="#aaa"
                    value={name}
                    onChangeText={value => updateKetubahSigner(i, value)}
                  />
                ))}
                <TouchableOpacity style={styles.addSignerButton} onPress={addKetubahSigner}>
                  <Text style={styles.addSignerText}>+ Add signer</Text>
                </TouchableOpacity>
              </View>
            )}

            {ritual.id === 'sheva_brachot' && (
              <View style={styles.signersSection}>
                <Text style={styles.signersLabel}>Blessing Reciters</Text>
                <View style={styles.reciterHeaderRow}>
                  <Text style={styles.reciterColHeader}>English Name</Text>
                  <Text style={styles.reciterColHeader}>Hebrew Name</Text>
                </View>
                {shevaBrachotReciters.map((reciter, i) => (
                  <View key={i} style={styles.reciterRow}>
                    <View style={styles.reciterBadge}>
                      <Text style={styles.reciterBadgeText}>{i + 1}</Text>
                    </View>
                    <TextInput
                      style={styles.reciterInput}
                      placeholder="English"
                      placeholderTextColor="#bbb"
                      value={reciter.english}
                      onChangeText={value => updateShevaBrachotReciter(i, 'english', value)}
                    />
                    <TextInput
                      style={[styles.reciterInput, styles.reciterInputHebrew]}
                      placeholder="עברית"
                      placeholderTextColor="#bbb"
                      value={reciter.hebrew}
                      onChangeText={value => updateShevaBrachotReciter(i, 'hebrew', value)}
                      textAlign="right"
                    />
                  </View>
                ))}
              </View>
            )}

            {ritual.id === 'chuppah' && (
              <View style={styles.chuppahSection}>

                {/* Heirlooms & Judaica */}
                <Text style={styles.signersLabel}>Heirlooms & Judaica</Text>
                {chuppahHeirlooms.map((item, i) => (
                  <TextInput
                    key={i}
                    style={styles.signerInput}
                    placeholder={`Item ${i + 1} (e.g. grandmother's tallit)`}
                    placeholderTextColor="#bbb"
                    value={item}
                    onChangeText={v => updateChuppahHeirloom(i, v)}
                  />
                ))}
                <TouchableOpacity style={styles.addSignerButton} onPress={addChuppahHeirloom}>
                  <Text style={styles.addSignerText}>+ Add item</Text>
                </TouchableOpacity>

                <View style={styles.chuppahDivider} />

                {/* Processional songs */}
                <Text style={styles.signersLabel}>Processional Songs (down the aisle)</Text>
                {aisleSongs.map((song, i) => (
                  <TextInput
                    key={i}
                    style={styles.signerInput}
                    placeholder={`Song ${i + 1}`}
                    placeholderTextColor="#bbb"
                    value={song}
                    onChangeText={v => updateAisleSong(i, v)}
                  />
                ))}
                <TouchableOpacity style={styles.addSignerButton} onPress={addAisleSong}>
                  <Text style={styles.addSignerText}>+ Add song</Text>
                </TouchableOpacity>

                <View style={styles.chuppahDivider} />

                {/* Under chuppah songs */}
                <Text style={styles.signersLabel}>Songs Under the Chuppah</Text>
                {chuppahSongs.map((song, i) => (
                  <TextInput
                    key={i}
                    style={styles.signerInput}
                    placeholder={`Song ${i + 1}`}
                    placeholderTextColor="#bbb"
                    value={song}
                    onChangeText={v => updateChuppahSong(i, v)}
                  />
                ))}
                <TouchableOpacity style={styles.addSignerButton} onPress={addChuppahSong}>
                  <Text style={styles.addSignerText}>+ Add song</Text>
                </TouchableOpacity>

                <View style={styles.chuppahDivider} />

                {/* Standing under chuppah */}
                <Text style={styles.signersLabel}>Standing Under the Chuppah</Text>
                <Text style={styles.chuppahSubtitle}>Parents, family & friends joining the couple</Text>
                {chuppahGuests.map((person, i) => (
                  <TextInput
                    key={i}
                    style={styles.signerInput}
                    placeholder={`Name & relation (e.g. Sarah Cohen – mother of groom)`}
                    placeholderTextColor="#bbb"
                    value={person}
                    onChangeText={v => updateChuppahGuest(i, v)}
                  />
                ))}
                <TouchableOpacity style={styles.addSignerButton} onPress={addChuppahGuest}>
                  <Text style={styles.addSignerText}>+ Add person</Text>
                </TouchableOpacity>

              </View>
            )}

            <TextInput
              style={styles.notesInput}
              placeholder="Add notes (location, participants, reminders…)"
              placeholderTextColor="#aaa"
              value={ritual.notes}
              onChangeText={text => updateRitual(ritual.id, { notes: text })}
              multiline
            />
          </View>
        ))}

        {/* Partner religion section */}
        {hasPartnerSection && (
          <>
            <Text style={styles.sectionHeader}>{getReligionLabel(partnerReligion)}</Text>
            {partnerRituals.map((ritual, index) => (
              <View key={ritual.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.indexBadge, styles.indexBadgePartner]}>
                    <Text style={styles.indexText}>{index + 1}</Text>
                  </View>
                  <View style={styles.titleBlock}>
                    <Text style={styles.ritualName}>{ritual.name}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.timeButton, ritual.time ? styles.timeButtonSet : null]}
                    onPress={() => openTimePicker(ritual, 'partner')}
                  >
                    <Text style={[styles.timeButtonText, ritual.time ? styles.timeButtonTextSet : null]}>
                      {formatTime(ritual.time)}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteButton} onPress={() => setConfirmDeleteId(ritual.id)}>
                    <Text style={styles.deleteButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.description}>{ritual.description}</Text>
                {ritual.time && (
                  <TouchableOpacity onPress={() => clearTime(ritual.id, 'partner')}>
                    <Text style={styles.clearTime}>Clear time</Text>
                  </TouchableOpacity>
                )}
                <TextInput
                  style={styles.notesInput}
                  placeholder="Add notes…"
                  placeholderTextColor="#aaa"
                  value={ritual.notes}
                  onChangeText={text => updatePartnerRitual(ritual.id, { notes: text })}
                  multiline
                />
              </View>
            ))}
          </>
        )}

        {/* Add custom part button */}
        <TouchableOpacity style={styles.addPartButton} onPress={addCustomRitual}>
          <Text style={styles.addPartText}>+ Add part to schedule</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{saved ? 'Saved ✓' : 'Save Schedule'}</Text>
        </TouchableOpacity>

        <View style={styles.bottomPad} />
      </ScrollView>

      {/* Delete confirmation modal */}
      {confirmDeleteId && (
        <Modal transparent animationType="fade" visible={true} onRequestClose={() => setConfirmDeleteId(null)}>
          <View style={styles.confirmOverlay}>
            <View style={styles.confirmSheet}>
              <Text style={styles.confirmTitle}>Remove this part?</Text>
              <Text style={styles.confirmBody}>
                {[...rituals, ...partnerRituals].find(r => r.id === confirmDeleteId)?.name || 'This item'} will be removed from your schedule.
              </Text>
              <TouchableOpacity style={styles.confirmDelete} onPress={() => {
                if (partnerRituals.find(r => r.id === confirmDeleteId)) deletePartnerRitual(confirmDeleteId);
                else deleteRitual(confirmDeleteId);
              }}>
                <Text style={styles.confirmDeleteText}>Remove</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setConfirmDeleteId(null)}>
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Time Picker Modal (iOS) */}
      {Platform.OS === 'ios' && editingTimeFor && (
        <Modal transparent animationType="slide" visible={true} onRequestClose={() => setEditingTimeFor(null)}>
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerSheet}>
              <View style={styles.pickerHeader}>
                <TouchableOpacity onPress={() => setEditingTimeFor(null)}>
                  <Text style={styles.pickerCancel}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={confirmTime}>
                  <Text style={styles.pickerDone}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={tempTime}
                mode="time"
                display="spinner"
                onChange={(_, date) => date && setTempTime(date)}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Time Picker (Android inline) */}
      {Platform.OS === 'android' && editingTimeFor && (
        <DateTimePicker
          value={tempTime}
          mode="time"
          display="default"
          onChange={(event, date) => {
            setEditingTimeFor(null);
            if (date && event.type !== 'dismissed') {
              if (editingSection === 'partner') updatePartnerRitual(editingTimeFor, { time: date });
              else updateRitual(editingTimeFor, { time: date });
            }
          }}
        />
      )}

      {/* Date Picker Modal (iOS) */}
      {Platform.OS === 'ios' && showDatePicker && (
        <Modal transparent animationType="slide" visible={true} onRequestClose={() => setShowDatePicker(false)}>
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerSheet}>
              <View style={styles.pickerHeader}>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.pickerCancel}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.pickerDone}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={eventDate ? new Date(eventDate) : new Date()}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Date Picker (Android inline) */}
      {Platform.OS === 'android' && showDatePicker && (
        <DateTimePicker
          value={eventDate ? new Date(eventDate) : new Date()}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (date && event.type !== 'dismissed') dispatch(setEventDate(date.toISOString()));
          }}
        />
      )}
    </View>
  );
}

const GOLD = '#AD7C00';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    width: 60,
  },
  backText: {
    fontSize: 18,
    color: GOLD,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  scrollContent: {
    padding: 20,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '700',
    color: GOLD,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Snell Roundhand' : 'serif',
    marginBottom: 4,
  },
  intro: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  indexBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  indexText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  titleBlock: {
    flex: 1,
  },
  ritualName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  hebrewName: {
    fontSize: 13,
    color: '#888',
    marginTop: 1,
  },
  customNameInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 2,
  },
  customDescInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: '#444',
    minHeight: 40,
    backgroundColor: '#fafafa',
    marginBottom: 8,
  },
  timeButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f5f5f5',
    flexShrink: 0,
  },
  timeButtonSet: {
    borderColor: GOLD,
    backgroundColor: '#fdf6e3',
  },
  timeButtonText: {
    fontSize: 12,
    color: '#888',
  },
  timeButtonTextSet: {
    color: GOLD,
    fontWeight: '600',
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  deleteButtonText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 19,
    marginBottom: 8,
  },
  clearTime: {
    fontSize: 12,
    color: '#c0392b',
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: '#333',
    minHeight: 40,
    backgroundColor: '#fafafa',
  },
  addPartButton: {
    borderWidth: 1.5,
    borderColor: GOLD,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  addPartText: {
    fontSize: 15,
    color: GOLD,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: GOLD,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bottomPad: {
    height: 40,
  },
  // Delete confirmation
  confirmOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 32,
  },
  confirmSheet: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
  },
  confirmTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
    marginBottom: 8,
  },
  confirmBody: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  confirmDelete: {
    backgroundColor: '#c0392b',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmDeleteText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  confirmCancel: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  confirmCancelText: {
    color: '#888',
    fontSize: 15,
  },
  // Time picker
  pickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  pickerSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 32,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerCancel: {
    fontSize: 16,
    color: '#888',
  },
  pickerDone: {
    fontSize: 16,
    color: GOLD,
    fontWeight: '600',
  },
  // Ketubah signers
  signersSection: {
    marginTop: 4,
    marginBottom: 10,
  },
  signersLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  signerInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#fafafa',
    marginBottom: 8,
  },
  addSignerButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GOLD,
  },
  addSignerText: {
    fontSize: 13,
    color: GOLD,
    fontWeight: '600',
  },
  reciterHeaderRow: {
    flexDirection: 'row',
    marginLeft: 36,
    marginBottom: 6,
    gap: 8,
  },
  reciterColHeader: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#aaa',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  reciterBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0e8d0',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  reciterBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: GOLD,
  },
  reciterInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#333',
    backgroundColor: '#fafafa',
  },
  reciterInputHebrew: {
    fontFamily: Platform.OS === 'ios' ? 'Arial Hebrew' : 'serif',
  },
  chuppahSection: {
    marginTop: 4,
    marginBottom: 10,
  },
  chuppahDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 14,
  },
  chuppahSubtitle: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 8,
    marginTop: -4,
  },
  dateCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#aaa',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: GOLD,
  },
  dateEdit: {
    fontSize: 20,
    color: GOLD,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 4,
  },
  indexBadgePartner: {
    backgroundColor: '#7a9e7e',
  },
});
