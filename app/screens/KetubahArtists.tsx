import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../src/services/api';

interface KetubahArtist {
  name: string;
  description: string;
  style: string;
  location: string;
  website: string;
  email: string;
  phone: string;
  priceRange: string;
  imageUrl: string;
}

// Default placeholder image
const DEFAULT_PLACEHOLDER = require('../../assets/images/circle-icon.png');

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

const LOCATIONS = [
  { label: 'All Locations', value: '' },
  { label: 'New York', value: 'New York' },
  { label: 'Los Angeles', value: 'Los Angeles' },
  { label: 'Chicago', value: 'Chicago' },
  { label: 'Israel', value: 'Israel' },
  { label: 'Ships Worldwide', value: 'worldwide shipping' },
];

const PRICE_RANGES = [
  { label: 'All Prices', value: '' },
  { label: 'Under $500', value: 'under $500' },
  { label: '$500 - $1,000', value: '$500-$1000' },
  { label: '$1,000 - $2,000', value: '$1000-$2000' },
  { label: 'Over $2,000', value: 'over $2000' },
];

// Temporary user ID until auth is implemented
const TEMP_USER_ID = 'user_123';

export default function KetubahArtists() {
  const [artists, setArtists] = useState<KetubahArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<KetubahArtist | null>(null);
  const [generalInfo, setGeneralInfo] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [appliedLocation, setAppliedLocation] = useState('');
  const [appliedPrice, setAppliedPrice] = useState('');
  const [savedArtists, setSavedArtists] = useState<Set<string>>(new Set());
  const [savedArtistsList, setSavedArtistsList] = useState<KetubahArtist[]>([]);
  const [savingArtist, setSavingArtist] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'saved'>('browse');

  useEffect(() => {
    fetchArtists();
    fetchSavedArtists();
  }, []);

  const fetchSavedArtists = async () => {
    try {
      const response = await api.checkSavedArtists({
        userId: TEMP_USER_ID,
        category: 'ketubah',
      });
      if (response.success && response.data) {
        setSavedArtists(new Set(response.data));
      }
    } catch (err) {
      console.log('Failed to fetch saved artists:', err);
    }
  };

  const toggleSaveArtist = async (artist: KetubahArtist) => {
    setSavingArtist(artist.name);
    const isSaved = savedArtists.has(artist.name);

    try {
      if (isSaved) {
        const response = await api.unsaveArtist({
          userId: TEMP_USER_ID,
          artistName: artist.name,
          category: 'ketubah',
        });
        if (response.success) {
          setSavedArtists(prev => {
            const newSet = new Set(prev);
            newSet.delete(artist.name);
            return newSet;
          });
        }
      } else {
        const response = await api.saveArtist({
          userId: TEMP_USER_ID,
          artistName: artist.name,
          artistData: artist,
          category: 'ketubah',
        });
        if (response.success) {
          setSavedArtists(prev => new Set(prev).add(artist.name));
        }
      }
    } catch (err) {
      console.log('Failed to toggle save:', err);
    } finally {
      setSavingArtist(null);
    }
  };

  const fetchArtists = async (location?: string, budget?: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.getKetubahArtists({
        location: location || undefined,
        budget: budget || undefined,
      });

      if (response.success && response.data) {
        setArtists(response.data.artists);
        setGeneralInfo(response.data.generalInfo);
      } else {
        setError(response.error || 'Failed to load artists');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    setAppliedLocation(selectedLocation);
    setAppliedPrice(selectedPrice);
    setShowFilters(false);
    fetchArtists(selectedLocation, selectedPrice);
  };

  const clearFilters = () => {
    setSelectedLocation('');
    setSelectedPrice('');
    setAppliedLocation('');
    setAppliedPrice('');
    setShowFilters(false);
    fetchArtists();
  };

  const hasActiveFilters = appliedLocation || appliedPrice;

  const isValidImageUrl = (url: string) => {
    return url && url.startsWith('http');
  };

  const handleOpenWebsite = (url: string) => {
    if (url && url.startsWith('http')) {
      Linking.openURL(url);
    }
  };

  const handleEmail = (email: string) => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    }
  };

  const handleCall = (phone: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, '')}`);
    }
  };

  const renderArtistCard = (artist: KetubahArtist, index: number) => {
    const isSaved = savedArtists.has(artist.name);
    const isSaving = savingArtist === artist.name;

    return (
      <TouchableOpacity
        key={`${artist.name}-${index}`}
        style={styles.artistCard}
        onPress={() => setSelectedArtist(artist)}
        activeOpacity={0.8}
      >
        <View style={styles.imageContainer}>
          {isValidImageUrl(artist.imageUrl) ? (
            <Image
              source={{ uri: artist.imageUrl }}
              style={styles.artistImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Image
                source={DEFAULT_PLACEHOLDER}
                style={styles.placeholderImage}
                resizeMode="contain"
              />
              <Text style={styles.placeholderText}>Ketubah</Text>
            </View>
          )}
          <View style={styles.styleTag}>
            <Text style={styles.styleTagText}>{artist.style}</Text>
          </View>
          <TouchableOpacity
            style={[styles.saveButton, isSaved && styles.saveButtonActive]}
            onPress={(e) => {
              e.stopPropagation();
              toggleSaveArtist(artist);
            }}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={isSaved ? '#fff' : '#AD7C00'} />
            ) : (
              <Text style={[styles.saveButtonText, isSaved && styles.saveButtonTextActive]}>
                {isSaved ? '♥' : '♡'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.artistName} numberOfLines={1}>
          {artist.name}
        </Text>
        <Text style={styles.artistLocation} numberOfLines={1}>
          {artist.location}
        </Text>
        <Text style={styles.priceRange}>{artist.priceRange}</Text>
      </TouchableOpacity>
    );
  };

  const renderArtistModal = () => {
    if (!selectedArtist) return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={!!selectedArtist}
        onRequestClose={() => setSelectedArtist(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {isValidImageUrl(selectedArtist.imageUrl) ? (
                <Image
                  source={{ uri: selectedArtist.imageUrl }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.modalImage, styles.modalPlaceholder]}>
                  <Image
                    source={DEFAULT_PLACEHOLDER}
                    style={styles.modalPlaceholderImage}
                    resizeMode="contain"
                  />
                </View>
              )}

              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <Text style={styles.modalTitle}>{selectedArtist.name}</Text>
                  <TouchableOpacity
                    style={[
                      styles.modalSaveButton,
                      savedArtists.has(selectedArtist.name) && styles.modalSaveButtonActive,
                    ]}
                    onPress={() => toggleSaveArtist(selectedArtist)}
                    disabled={savingArtist === selectedArtist.name}
                  >
                    {savingArtist === selectedArtist.name ? (
                      <ActivityIndicator size="small" color="#AD7C00" />
                    ) : (
                      <Text style={styles.modalSaveButtonText}>
                        {savedArtists.has(selectedArtist.name) ? '♥ Saved' : '♡ Save'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
                <Text style={styles.modalStyle}>{selectedArtist.style}</Text>
              </View>

              <Text style={styles.modalDescription}>
                {selectedArtist.description}
              </Text>

              <View style={styles.detailsSection}>
                <Text style={styles.detailsSectionTitle}>Details</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>{selectedArtist.location}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Price Range</Text>
                  <Text style={styles.detailValue}>{selectedArtist.priceRange}</Text>
                </View>
              </View>

              <View style={styles.contactSection}>
                <Text style={styles.detailsSectionTitle}>Contact</Text>

                {selectedArtist.website && (
                  <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => handleOpenWebsite(selectedArtist.website)}
                  >
                    <Text style={styles.contactButtonText}>Visit Website</Text>
                  </TouchableOpacity>
                )}

                {selectedArtist.email && (
                  <TouchableOpacity
                    style={styles.contactButtonOutline}
                    onPress={() => handleEmail(selectedArtist.email)}
                  >
                    <Text style={styles.contactButtonOutlineText}>
                      {selectedArtist.email}
                    </Text>
                  </TouchableOpacity>
                )}

                {selectedArtist.phone && (
                  <TouchableOpacity
                    style={styles.contactButtonOutline}
                    onPress={() => handleCall(selectedArtist.phone)}
                  >
                    <Text style={styles.contactButtonOutlineText}>
                      {selectedArtist.phone}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedArtist(null)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#AD7C00" />
        <Text style={styles.loadingText}>Finding Ketubah artists...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchArtists}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderFilterModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showFilters}
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.filterModalContent}>
          <Text style={styles.filterModalTitle}>Filter Artists</Text>

          <Text style={styles.filterLabel}>Location</Text>
          <View style={styles.filterOptions}>
            {LOCATIONS.map((loc) => (
              <TouchableOpacity
                key={loc.value}
                style={[
                  styles.filterChip,
                  selectedLocation === loc.value && styles.filterChipSelected,
                ]}
                onPress={() => setSelectedLocation(loc.value)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedLocation === loc.value && styles.filterChipTextSelected,
                  ]}
                >
                  {loc.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterLabel}>Price Range</Text>
          <View style={styles.filterOptions}>
            {PRICE_RANGES.map((price) => (
              <TouchableOpacity
                key={price.value}
                style={[
                  styles.filterChip,
                  selectedPrice === price.value && styles.filterChipSelected,
                ]}
                onPress={() => setSelectedPrice(price.value)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedPrice === price.value && styles.filterChipTextSelected,
                  ]}
                >
                  {price.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.filterButtons}>
            <TouchableOpacity style={styles.applyButton} onPress={applyFilters}>
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>Back to Event</Text>
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Ketubah Artists</Text>
        <Text style={styles.subtitle}>
          Find the perfect artist for your Ketubah
        </Text>

        <TouchableOpacity
          style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(true)}
        >
          <Text style={[styles.filterButtonText, hasActiveFilters && styles.filterButtonTextActive]}>
            {hasActiveFilters ? 'Filters Applied' : 'Filter by Location & Price'}
          </Text>
        </TouchableOpacity>

        {hasActiveFilters && (
          <View style={styles.activeFiltersRow}>
            {appliedLocation && (
              <View style={styles.activeFilterTag}>
                <Text style={styles.activeFilterTagText}>
                  {LOCATIONS.find(l => l.value === appliedLocation)?.label}
                </Text>
              </View>
            )}
            {appliedPrice && (
              <View style={styles.activeFilterTag}>
                <Text style={styles.activeFilterTagText}>
                  {PRICE_RANGES.find(p => p.value === appliedPrice)?.label}
                </Text>
              </View>
            )}
          </View>
        )}

        {generalInfo && (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>{generalInfo}</Text>
          </View>
        )}

        <View style={styles.gridContainer}>
          {artists.map((artist, index) => renderArtistCard(artist, index))}
        </View>
      </ScrollView>

      {renderArtistModal()}
      {renderFilterModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingTop: 50,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 16,
    color: '#AD7C00',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '300',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Snell Roundhand' : 'serif',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#AD7C00',
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  artistCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH,
    backgroundColor: '#f5f5f5',
    position: 'relative',
  },
  artistImage: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E8D5B0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderImage: {
    width: 40,
    height: 40,
    opacity: 0.5,
  },
  placeholderText: {
    marginTop: 8,
    color: '#AD7C00',
    fontSize: 12,
    fontWeight: '600',
  },
  styleTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(173, 124, 0, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  styleTagText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  saveButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  saveButtonActive: {
    backgroundColor: '#AD7C00',
  },
  saveButtonText: {
    fontSize: 18,
    color: '#AD7C00',
  },
  saveButtonTextActive: {
    color: '#fff',
  },
  artistName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  artistLocation: {
    fontSize: 12,
    color: '#666',
    paddingHorizontal: 12,
    marginTop: 4,
  },
  priceRange: {
    fontSize: 12,
    color: '#AD7C00',
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#c00',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#AD7C00',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalPlaceholder: {
    backgroundColor: '#E8D5B0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalPlaceholderImage: {
    width: 60,
    height: 60,
    opacity: 0.5,
  },
  modalHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#222',
    flex: 1,
  },
  modalSaveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#AD7C00',
    marginLeft: 12,
  },
  modalSaveButtonActive: {
    backgroundColor: '#AD7C00',
  },
  modalSaveButtonText: {
    color: '#AD7C00',
    fontSize: 14,
    fontWeight: '600',
  },
  modalStyle: {
    fontSize: 16,
    color: '#AD7C00',
    fontWeight: '600',
    marginTop: 4,
  },
  modalDescription: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  detailsSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  detailsSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#222',
    fontWeight: '500',
  },
  contactSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  contactButton: {
    backgroundColor: '#AD7C00',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  contactButtonOutline: {
    borderWidth: 2,
    borderColor: '#AD7C00',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  contactButtonOutlineText: {
    color: '#AD7C00',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  filterButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#AD7C00',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#AD7C00',
  },
  filterButtonText: {
    color: '#AD7C00',
    fontSize: 16,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  activeFilterTag: {
    backgroundColor: '#E8D5B0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  activeFilterTagText: {
    color: '#AD7C00',
    fontSize: 12,
    fontWeight: '600',
  },
  filterModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  filterModalTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterChipSelected: {
    backgroundColor: '#AD7C00',
    borderColor: '#AD7C00',
  },
  filterChipText: {
    color: '#333',
    fontSize: 14,
  },
  filterChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  filterButtons: {
    marginTop: 24,
  },
  applyButton: {
    backgroundColor: '#AD7C00',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
