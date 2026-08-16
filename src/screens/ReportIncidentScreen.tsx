import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { IncidentCategory, UrgencyLevel, Incident } from '../types';
import { Camera, MapPin, AlertCircle, Check, X, Shield, UploadCloud, RefreshCw, Trash2, ArrowLeft } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

interface ReportIncidentScreenProps {
  onClose: () => void;
  onSubmitIncident: (newIncident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>) => void;
}

const CATEGORIES: IncidentCategory[] = [
  'Suspicious Activity',
  'Theft & Robbery',
  'Burglary & Break-in',
  'Fire Emergency',
  'Medical Emergency',
  'Maintenance & Hazard',
  'Noise / Disturbance',
  'Vandalism',
];

const URGENCY_LEVELS: { label: UrgencyLevel; color: string; desc: string }[] = [
  { label: 'LOW', color: '#3b82f6', desc: 'Non-urgent maintenance or noise query' },
  { label: 'MEDIUM', color: '#eab308', desc: 'Suspicious vehicle or loose animal' },
  { label: 'HIGH', color: '#f97316', desc: 'Fence break, theft attempt, or property damage' },
  { label: 'CRITICAL_SOS', color: '#ef4444', desc: 'Immediate threat, fire, or active burglary' },
];

export const ReportIncidentScreen: React.FC<ReportIncidentScreenProps> = ({
  onClose,
  onSubmitIncident,
}) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IncidentCategory>('Suspicious Activity');
  const [urgency, setUrgency] = useState<UrgencyLevel>('MEDIUM');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  
  // Real GPS Location state - strict null initialization, no fake default coordinates
  const [locationAddress, setLocationAddress] = useState('Fetching live GPS location...');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchCurrentLocation();
  }, []);

  const fetchCurrentLocation = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationAddress('Location permission denied (Tap to retry)');
        setLatitude(null);
        setLongitude(null);
        setIsLocating(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const lat = location.coords.latitude;
      const lng = location.coords.longitude;
      setLatitude(lat);
      setLongitude(lng);

      // Attempt Reverse Geocoding
      try {
        const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
        if (geocode && geocode.length > 0) {
          const item = geocode[0];
          const addressParts = [
            item.name || item.streetNumber,
            item.street,
            item.subregion || item.city,
            item.country,
          ].filter(Boolean);
          const fullAddress = addressParts.length > 0 ? addressParts.join(', ') : `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          setLocationAddress(fullAddress);
        } else {
          setLocationAddress(`GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        }
      } catch {
        setLocationAddress(`GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      }
    } catch (err) {
      console.warn('GPS location error:', err);
      setLocationAddress('GPS location unavailable (Tap to retry)');
      setLatitude(null);
      setLongitude(null);
    } finally {
      setIsLocating(false);
    }
  };

  const handlePickPhoto = () => {
    Alert.alert(
      'Attach Photo Evidence',
      'Choose image source:',
      [
        {
          text: 'Take Photo with Camera',
          onPress: handleLaunchCamera,
        },
        {
          text: 'Choose from Photo Library',
          onPress: handleLaunchLibrary,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const handleLaunchCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to capture incident photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Camera Error', 'Could not access device camera.');
    }
  };

  const handleLaunchLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Photo library permission is required to attach images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.8,
        mediaTypes: ['images'],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not select photo from gallery.');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a brief title for the incident report.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Missing Description', 'Please add details describing what you observed.');
      return;
    }
    if (latitude === null || longitude === null) {
      Alert.alert('GPS Location Required', 'Valid live GPS location coordinates are required. Please ensure location is enabled and tap to refresh GPS.');
      return;
    }

    const userUnitStr = user?.residence 
      ? `${user.residence.streetAddress || ''} ${user.residence.unitNumber || ''}`.trim()
      : 'Residence Unit';

    setIsSubmitting(true);
    try {
      await onSubmitIncident({
        title: title.trim(),
        category,
        urgency,
        status: 'REPORTED',
        description: description.trim(),
        location: {
          latitude,
          longitude,
          addressName: locationAddress,
          zone: user?.residence?.zone || 'Zone B',
        },
        reportedBy: {
          id: user?.id || 'res-curr',
          name: user?.name || 'Resident',
          phone: user?.phone || '',
          unitNumber: userUnitStr || 'Residence Unit',
        },
        photoUri,
      });

      onClose();
    } catch (err: any) {
      Alert.alert('Submission Error', err?.message || 'Could not submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.modalOverlay}>
      <View style={styles.modalHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onClose} disabled={isSubmitting}>
          <ArrowLeft size={18} color="#0f172a" />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.modalTitleRow}>
          <Shield size={18} color="#3b82f6" />
          <Text style={styles.modalTitle}>File Incident Report</Text>
        </View>

        <TouchableOpacity onPress={onClose} style={styles.closeBtn} disabled={isSubmitting}>
          <X size={18} color="#0f172a" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.formContent} contentContainerStyle={styles.formScroll}>
        {/* Title Input */}
        <Text style={styles.label}>Incident Headline / Subject *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Broken streetlight, Unregistered vehicle..."
          placeholderTextColor="#64748b"
          value={title}
          onChangeText={setTitle}
        />

        {/* Category Selector */}
        <Text style={styles.label}>Incident Category *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.categoryChipText, category === cat && styles.categoryChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Priority Urgency Selection */}
        <Text style={styles.label}>Urgency Priority Level *</Text>
        <View style={styles.urgencyGrid}>
          {URGENCY_LEVELS.map((u) => (
            <TouchableOpacity
              key={u.label}
              style={[
                styles.urgencyCard,
                urgency === u.label && { borderColor: u.color, backgroundColor: 'rgba(30, 41, 59, 0.9)' },
              ]}
              onPress={() => setUrgency(u.label)}
            >
              <View style={[styles.urgencyDot, { backgroundColor: u.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.urgencyTitle, urgency === u.label && { color: u.color }]}>
                  {u.label}
                </Text>
                <Text style={styles.urgencyDesc}>{u.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Detailed Description */}
        <Text style={styles.label}>Detailed Description & Observations *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
          placeholder="Describe what happened, suspicious behavior, car license plates, or hazards..."
          placeholderTextColor="#64748b"
          value={description}
          onChangeText={setDescription}
        />

        {/* Photo Evidence Attachment */}
        <Text style={styles.label}>Photo / Evidence Attachment</Text>
        {photoUri ? (
          <View style={styles.photoPreviewContainer}>
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            <View style={styles.photoActionRow}>
              <TouchableOpacity style={styles.changePhotoBtn} onPress={handlePickPhoto}>
                <Camera size={14} color="#ffffff" />
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.removePhotoBtn} onPress={() => setPhotoUri(undefined)}>
                <Trash2 size={14} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.uploadBox} onPress={handlePickPhoto}>
            <UploadCloud size={28} color="#3b82f6" />
            <Text style={styles.uploadText}>Tap to Capture or Attach Photo Evidence</Text>
            <Text style={styles.uploadSubText}>Camera or Photo Library</Text>
          </TouchableOpacity>
        )}

        {/* Real GPS Location Tag */}
        <TouchableOpacity style={styles.locationTagBox} onPress={fetchCurrentLocation}>
          <MapPin size={16} color="#38bdf8" />
          <Text style={styles.locationTagText} numberOfLines={1}>
            {locationAddress}
          </Text>
          {isLocating ? (
            <ActivityIndicator size="small" color="#0284c7" />
          ) : (
            <RefreshCw size={14} color="#0284c7" />
          )}
        </TouchableOpacity>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Check size={18} color="#ffffff" />
              <Text style={styles.submitBtnText}>Dispatch Report to Security</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Secondary Cancel / Back Button */}
        <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={isSubmitting}>
          <Text style={styles.cancelBtnText}>Cancel & Go Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '800',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  backBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  formContent: {
    flex: 1,
  },
  formScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    color: '#0f172a',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryChip: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  categoryChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  categoryChipText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  urgencyGrid: {
    gap: 8,
    marginBottom: 8,
  },
  urgencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    gap: 12,
  },
  urgencyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  urgencyTitle: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  urgencyDesc: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  uploadBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  uploadText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  uploadSubText: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  photoPreviewContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  photoActionRow: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 10,
    right: 10,
    gap: 8,
  },
  changePhotoBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  changePhotoText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  removePhotoBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationTagBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    padding: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 20,
  },
  locationTagText: {
    flex: 1,
    color: '#0284c7',
    fontSize: 12,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 10,
  },
  submitBtnDisabled: {
    backgroundColor: '#cbd5e1',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 10,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  cancelBtnText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
});


