import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppSelector } from '../../src/store/hooks';
import { api } from '../../src/services/api';

interface VendorCategory {
  name: string;
  description: string;
  tips: string[];
  searchTerms: string[];
}

interface VendorData {
  categories: VendorCategory[];
  generalAdvice: string;
}

export default function VendorRecommendations() {
  const { vendorType } = useLocalSearchParams<{ vendorType?: string }>();
  const religion = useAppSelector((state) => state.user.religion);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [vendorData, setVendorData] = useState<VendorData | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const title = vendorType ? `${vendorType} Recommendations` : 'Vendor Recommendations';

  useEffect(() => {
    fetchRecommendations();
  }, [vendorType]);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.getVendorRecommendations({
        religion: religion || 'general',
        eventType: 'wedding',
        vendorType: vendorType || undefined,
        location: undefined,
        budget: undefined,
      });

      if (response.success && response.data) {
        setVendorData(response.data);
      } else {
        setError(response.error || 'Failed to load recommendations');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryName: string) => {
    setExpandedCategory(
      expandedCategory === categoryName ? null : categoryName
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#AD7C00" />
        <Text style={styles.loadingText}>
          Getting personalized vendor recommendations...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchRecommendations}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backArrow}
          onPress={() => router.back()}
        >
          <Text style={styles.backArrowText}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>
        {vendorData?.generalAdvice && (
          <View style={styles.adviceContainer}>
            <Text style={styles.adviceTitle}>Planning Tips</Text>
            <Text style={styles.adviceText}>{vendorData.generalAdvice}</Text>
          </View>
        )}

        {vendorData?.categories.map((category) => (
          <View key={category.name} style={styles.categoryContainer}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => toggleCategory(category.name)}
            >
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.expandIcon}>
                {expandedCategory === category.name ? '−' : '+'}
              </Text>
            </TouchableOpacity>

            {expandedCategory === category.name && (
              <View style={styles.categoryContent}>
                <Text style={styles.categoryDescription}>
                  {category.description}
                </Text>

                <Text style={styles.tipsHeader}>Tips:</Text>
                {category.tips.map((tip, index) => (
                  <View key={index} style={styles.tipRow}>
                    <Text style={styles.tipBullet}>•</Text>
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                ))}

                <Text style={styles.searchHeader}>Search for:</Text>
                <View style={styles.searchTermsContainer}>
                  {category.searchTerms.map((term, index) => (
                    <View key={index} style={styles.searchTerm}>
                      <Text style={styles.searchTermText}>{term}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backArrow: {
    padding: 10,
    marginRight: 10,
  },
  backArrowText: {
    fontSize: 24,
    color: '#AD7C00',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#AD7C00',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    color: '#AD7C00',
    fontSize: 16,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  adviceContainer: {
    backgroundColor: '#FFF8E7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#AD7C00',
  },
  adviceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#AD7C00',
    marginBottom: 8,
  },
  adviceText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  categoryContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#AD7C00',
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  expandIcon: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  categoryContent: {
    padding: 16,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 16,
  },
  tipsHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  tipRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  tipBullet: {
    color: '#AD7C00',
    fontSize: 16,
    marginRight: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  searchHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 8,
  },
  searchTermsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  searchTerm: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  searchTermText: {
    fontSize: 13,
    color: '#333',
  },
});
