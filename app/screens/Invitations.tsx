import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

export default function Invitations() {

  const handleUploadOwn = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert('Permission to access photos is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      // Handle the uploaded image
      alert('Invitation uploaded successfully!');
      // TODO: Save the image URI to state/storage
    }
  };

  const handleFindVendors = () => {
    router.push('/screens/VendorRecommendations?vendorType=Invitations');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>Back to Event</Text>
      </TouchableOpacity>
      <View style={styles.header}>
        <Text style={styles.title}>Invitations</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>How would you like to handle your invitations?</Text>

        <TouchableOpacity style={styles.optionButton} onPress={handleUploadOwn}>
          <Text style={styles.optionTitle}>Upload Your Own</Text>
          <Text style={styles.optionDescription}>
            Already have your invitation or save the date designed? Upload it here.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionButton} onPress={handleFindVendors}>
          <Text style={styles.optionTitle}>Find Vendors</Text>
          <Text style={styles.optionDescription}>
            Get AI-powered recommendations for invitation designers and stationers.
          </Text>
        </TouchableOpacity>
      </View>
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
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: '300',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Snell Roundhand' : 'serif',
    fontStyle: 'italic',
    marginTop: 10,
  },
  content: {
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#AD7C00',
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#AD7C00',
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
