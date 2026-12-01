import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../src/services/api';

const GOLD = '#AD7C00';

type MenuItem = { name: string; description: string; selected: boolean };
type MenuCategory = { category: string; items: MenuItem[] };

export default function CateringPlanner() {
  const { vendorType } = useLocalSearchParams<{ vendorType: string }>();
  const title = vendorType ?? 'Catering';

  const [step1Done, setStep1Done] = useState(false);
  const [step2Done, setStep2Done] = useState(false);
  const [step3Done, setStep3Done] = useState(false);
  const [step4Done, setStep4Done] = useState(false);

  // Step 2
  const [catererName, setCatererName] = useState('');
  const [catererPhone, setCatererPhone] = useState('');
  const [catererEmail, setCatererEmail] = useState('');

  // Step 3 — menu
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [menuExpanded, setMenuExpanded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Step 4 — drinks
  const [brideDrink, setBrideDrink] = useState('');
  const [groomDrink, setGroomDrink] = useState('');
  const [wines, setWines] = useState<{ type: string; quantity: string }[]>([{ type: '', quantity: '' }]);
  const [liquors, setLiquors] = useState<{ type: string; quantity: string }[]>([{ type: '', quantity: '' }]);

  const addWine = () => setWines(prev => [...prev, { type: '', quantity: '' }]);
  const updateWine = (i: number, field: 'type' | 'quantity', v: string) =>
    setWines(prev => prev.map((x, idx) => idx === i ? { ...x, [field]: v } : x));

  const addLiquor = () => setLiquors(prev => [...prev, { type: '', quantity: '' }]);
  const updateLiquor = (i: number, field: 'type' | 'quantity', v: string) =>
    setLiquors(prev => prev.map((x, idx) => idx === i ? { ...x, [field]: v } : x));

  const completedCount = [step1Done, step2Done, step3Done, step4Done].filter(Boolean).length;
  const menuUploaded = menuCategories.length > 0;
  const totalItems = menuCategories.reduce((sum, c) => sum + c.items.length, 0);
  const selectedItems = menuCategories.reduce((sum, c) => sum + c.items.filter(i => i.selected).length, 0);

  const toggleItem = (catIdx: number, itemIdx: number) => {
    setMenuCategories(prev =>
      prev.map((cat, ci) =>
        ci !== catIdx ? cat : {
          ...cat,
          items: cat.items.map((item, ii) =>
            ii !== itemIdx ? item : { ...item, selected: !item.selected }
          ),
        }
      )
    );
  };

  const processFile = async (base64: string, mediaType: string, fileType: 'image' | 'pdf') => {
    setProcessing(true);
    setUploadError(null);
    try {
      const result = await api.processMenu({ data: base64, mediaType, fileType });
      if (result.success && 'categories' in result && result.categories) {
        setMenuCategories(
          result.categories.map((cat: { category: string; items: { name: string; description: string }[] }) => ({
            category: cat.category,
            items: cat.items.map((item: { name: string; description: string }) => ({ ...item, selected: true })),
          }))
        );
        setMenuExpanded(true);
      } else {
        setUploadError(('error' in result && result.error) || 'Failed to extract menu items.');
      }
    } catch {
      setUploadError('An error occurred while processing the file.');
    } finally {
      setProcessing(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0].base64) {
      const asset = result.assets[0];
      await processFile(asset.base64!, asset.mimeType ?? 'image/jpeg', 'image');
    }
  };

  const pickPdf = async () => {
    try {
      const DocumentPicker = require('expo-document-picker');
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (result.canceled) return;
      const FileSystem = require('expo-file-system');
      const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await processFile(base64, 'application/pdf', 'pdf');
    } catch {
      setUploadError('PDF picker unavailable. Run: npx expo install expo-document-picker expo-file-system');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressCount}>{completedCount} / 4</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${(completedCount / 4) * 100}%` }]} />
          </View>
        </View>

        {/* Step 1 */}
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <TouchableOpacity style={[styles.stepCircle, step1Done && styles.stepCircleDone]} onPress={() => setStep1Done(p => !p)}>
              {step1Done && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <View style={styles.stepTitleBlock}>
              <Text style={styles.stepBadgeText}>Step 1</Text>
              <Text style={[styles.stepTitle, step1Done && styles.stepTitleDone]}>Find a Caterer</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.outlineButton} onPress={() => router.push('/screens/VendorGallery?vendorType=Catering')}>
            <Text style={styles.outlineButtonText}>Browse Caterers →</Text>
          </TouchableOpacity>
        </View>

        {/* Step 2 */}
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <TouchableOpacity style={[styles.stepCircle, step2Done && styles.stepCircleDone]} onPress={() => setStep2Done(p => !p)}>
              {step2Done && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <View style={styles.stepTitleBlock}>
              <Text style={styles.stepBadgeText}>Step 2</Text>
              <Text style={[styles.stepTitle, step2Done && styles.stepTitleDone]}>Assign Caterer</Text>
            </View>
          </View>
          <TextInput style={styles.input} placeholder="Caterer name" placeholderTextColor="#bbb" value={catererName} onChangeText={setCatererName} />
          <TextInput style={styles.input} placeholder="Phone number" placeholderTextColor="#bbb" value={catererPhone} onChangeText={setCatererPhone} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Email address" placeholderTextColor="#bbb" value={catererEmail} onChangeText={setCatererEmail} keyboardType="email-address" autoCapitalize="none" />
        </View>

        {/* Step 3 — Menu */}
        <View style={styles.stepCard}>
          {/* Tappable header — toggles expanded when menu is uploaded */}
          <TouchableOpacity
            style={styles.stepHeader}
            onPress={() => menuUploaded && setMenuExpanded(p => !p)}
            activeOpacity={menuUploaded ? 0.7 : 1}
          >
            <TouchableOpacity style={[styles.stepCircle, step3Done && styles.stepCircleDone]} onPress={() => setStep3Done(p => !p)}>
              {step3Done && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <View style={styles.stepTitleBlock}>
              <Text style={styles.stepBadgeText}>Step 3</Text>
              <Text style={[styles.stepTitle, step3Done && styles.stepTitleDone]}>Menu Selection</Text>
              {menuUploaded && (
                <Text style={styles.menuSummary}>{selectedItems} of {totalItems} items selected</Text>
              )}
            </View>
            {menuUploaded && (
              <Text style={styles.chevron}>{menuExpanded ? '▲' : '▼'}</Text>
            )}
          </TouchableOpacity>

          {/* Upload buttons — always visible until a menu is loaded */}
          {!menuUploaded && (
            <>
              <View style={styles.uploadRow}>
                <TouchableOpacity style={styles.uploadButton} onPress={pickImage} disabled={processing}>
                  <Text style={styles.uploadIcon}>🖼</Text>
                  <Text style={styles.uploadButtonText}>Add Photo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.uploadButton} onPress={pickPdf} disabled={processing}>
                  <Text style={styles.uploadIcon}>📄</Text>
                  <Text style={styles.uploadButtonText}>Add PDF</Text>
                </TouchableOpacity>
              </View>
              {processing && (
                <View style={styles.processingRow}>
                  <ActivityIndicator color={GOLD} />
                  <Text style={styles.processingText}>Reading menu with AI…</Text>
                </View>
              )}
              {uploadError && <Text style={styles.errorText}>{uploadError}</Text>}
            </>
          )}

          {/* Re-upload option once menu is loaded */}
          {menuUploaded && (
            <View style={styles.reuploadRow}>
              <TouchableOpacity onPress={pickImage} disabled={processing}>
                <Text style={styles.reuploadText}>🖼 Replace</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={pickPdf} disabled={processing}>
                <Text style={styles.reuploadText}>📄 Replace PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setMenuCategories([]); setMenuExpanded(false); }}>
                <Text style={styles.removeText}>✕ Remove</Text>
              </TouchableOpacity>
              {processing && <ActivityIndicator color={GOLD} size="small" />}
            </View>
          )}

          {/* Expanded menu items grouped by category */}
          {menuUploaded && menuExpanded && (
            <View style={styles.menuList}>
              {menuCategories.map((cat, catIdx) => (
                <View key={catIdx} style={styles.categoryBlock}>
                  <Text style={styles.categoryLabel}>{cat.category}</Text>
                  {cat.items.map((item, itemIdx) => (
                    <TouchableOpacity
                      key={itemIdx}
                      style={styles.menuItemRow}
                      onPress={() => toggleItem(catIdx, itemIdx)}
                    >
                      <View style={[styles.menuCheckbox, item.selected && styles.menuCheckboxSelected]}>
                        {item.selected && <Text style={styles.menuCheckmark}>✓</Text>}
                      </View>
                      <View style={styles.menuItemText}>
                        <Text style={[styles.menuItemName, !item.selected && styles.menuItemOff]}>{item.name}</Text>
                        {item.description ? (
                          <Text style={styles.menuItemDesc}>{item.description}</Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Step 4 — Drink Selection */}
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <TouchableOpacity style={[styles.stepCircle, step4Done && styles.stepCircleDone]} onPress={() => setStep4Done(p => !p)}>
              {step4Done && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <View style={styles.stepTitleBlock}>
              <Text style={styles.stepBadgeText}>Step 4</Text>
              <Text style={[styles.stepTitle, step4Done && styles.stepTitleDone]}>Drink Selection</Text>
            </View>
          </View>

          {/* Bride & Groom signature drinks */}
          <Text style={styles.drinkSectionLabel}>Signature Drinks</Text>
          <View style={styles.drinkRow}>
            <View style={styles.drinkField}>
              <Text style={styles.drinkFieldLabel}>🌸 Bride</Text>
              <TextInput
                style={styles.input}
                placeholder="Bride's drink"
                placeholderTextColor="#bbb"
                value={brideDrink}
                onChangeText={setBrideDrink}
              />
            </View>
            <View style={styles.drinkField}>
              <Text style={styles.drinkFieldLabel}>🤵 Groom</Text>
              <TextInput
                style={styles.input}
                placeholder="Groom's drink"
                placeholderTextColor="#bbb"
                value={groomDrink}
                onChangeText={setGroomDrink}
              />
            </View>
          </View>

          {/* Wine */}
          <Text style={styles.drinkSectionLabel}>Wine</Text>
          {wines.map((wine, i) => (
            <View key={i} style={styles.quantityRow}>
              <TextInput
                style={[styles.input, styles.quantityType]}
                placeholder="Type (e.g. Cabernet)"
                placeholderTextColor="#bbb"
                value={wine.type}
                onChangeText={v => updateWine(i, 'type', v)}
              />
              <TextInput
                style={[styles.input, styles.quantityAmount]}
                placeholder="Qty (bottles)"
                placeholderTextColor="#bbb"
                value={wine.quantity}
                onChangeText={v => updateWine(i, 'quantity', v)}
                keyboardType="numeric"
              />
            </View>
          ))}
          <TouchableOpacity style={styles.addItemButton} onPress={addWine}>
            <Text style={styles.addItemText}>+ Add wine</Text>
          </TouchableOpacity>

          {/* Liquor */}
          <Text style={[styles.drinkSectionLabel, { marginTop: 16 }]}>Liquor</Text>
          {liquors.map((liquor, i) => (
            <View key={i} style={styles.quantityRow}>
              <TextInput
                style={[styles.input, styles.quantityType]}
                placeholder="Type (e.g. Vodka)"
                placeholderTextColor="#bbb"
                value={liquor.type}
                onChangeText={v => updateLiquor(i, 'type', v)}
              />
              <TextInput
                style={[styles.input, styles.quantityAmount]}
                placeholder="Qty (bottles)"
                placeholderTextColor="#bbb"
                value={liquor.quantity}
                onChangeText={v => updateLiquor(i, 'quantity', v)}
                keyboardType="numeric"
              />
            </View>
          ))}
          <TouchableOpacity style={styles.addItemButton} onPress={addLiquor}>
            <Text style={styles.addItemText}>+ Add liquor</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingBottom: 16, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backButton: { width: 60 },
  backText: { fontSize: 18, color: GOLD, fontWeight: '500' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#222', fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  scrollContent: { padding: 20 },
  progressSection: { marginBottom: 24 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 13, fontWeight: '600', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5 },
  progressCount: { fontSize: 13, fontWeight: '700', color: GOLD },
  progressBarBg: { height: 6, backgroundColor: '#e8e8e8', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: GOLD, borderRadius: 3 },
  stepCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: '#e8e8e8',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  stepCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepCircleDone: { backgroundColor: GOLD, borderColor: GOLD },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  stepTitleBlock: { flex: 1 },
  stepBadgeText: { fontSize: 11, color: '#aaa', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  stepTitle: { fontSize: 16, fontWeight: '600', color: '#222', marginTop: 1 },
  stepTitleDone: { color: GOLD },
  menuSummary: { fontSize: 12, color: '#aaa', marginTop: 2 },
  chevron: { fontSize: 12, color: '#aaa', paddingHorizontal: 4 },
  input: {
    borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, color: '#333',
    backgroundColor: '#fafafa', marginBottom: 8,
  },
  outlineButton: { borderWidth: 1, borderColor: GOLD, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  outlineButtonText: { color: GOLD, fontSize: 14, fontWeight: '600' },
  uploadRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  uploadButton: {
    flex: 1, borderWidth: 1.5, borderColor: GOLD, borderStyle: 'dashed',
    borderRadius: 10, paddingVertical: 16, alignItems: 'center', gap: 6,
  },
  uploadIcon: { fontSize: 24 },
  uploadButtonText: { color: GOLD, fontSize: 13, fontWeight: '600' },
  processingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 8 },
  processingText: { color: '#888', fontSize: 14 },
  errorText: { color: '#c0392b', fontSize: 13, marginTop: 6 },
  reuploadRow: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 4 },
  reuploadText: { fontSize: 12, color: '#aaa', fontWeight: '500' },
  removeText: { fontSize: 12, color: '#c0392b', fontWeight: '500' },
  menuList: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 12 },
  categoryBlock: { marginBottom: 16 },
  categoryLabel: {
    fontSize: 11, fontWeight: '700', color: GOLD,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8,
  },
  menuItemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  menuCheckbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 },
  menuCheckboxSelected: { backgroundColor: GOLD, borderColor: GOLD },
  menuCheckmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  menuItemText: { flex: 1 },
  menuItemName: { fontSize: 14, fontWeight: '600', color: '#222' },
  menuItemOff: { color: '#bbb', textDecorationLine: 'line-through' },
  menuItemDesc: { fontSize: 12, color: '#888', marginTop: 2, lineHeight: 17 },
  addItemButton: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: GOLD, marginTop: 2 },
  addItemText: { fontSize: 13, color: GOLD, fontWeight: '600' },
  drinkSectionLabel: { fontSize: 12, fontWeight: '700', color: GOLD, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  drinkRow: { flexDirection: 'row', gap: 10 },
  drinkField: { flex: 1 },
  drinkFieldLabel: { fontSize: 12, fontWeight: '600', color: '#888', marginBottom: 4 },
  quantityRow: { flexDirection: 'row', gap: 8 },
  quantityType: { flex: 2, marginBottom: 8 },
  quantityAmount: { flex: 1, marginBottom: 8 },
  bottomPad: { height: 40 },
});
