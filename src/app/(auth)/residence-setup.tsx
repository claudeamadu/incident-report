import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { UserRole, ResidenceSetup } from '@/types';
import { Building2, MapPin, Home, Shield, Save, CheckCircle, ArrowRight, UserCheck, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ResidenceSetupScreen() {
  const { user, updateResidence } = useAuth();
  const router = useRouter();

  const currentRes = user?.residence;

  const [communityName, setCommunityName] = useState(currentRes?.communityName || '');
  const [zone, setZone] = useState(currentRes?.zone || '');
  const [streetAddress, setStreetAddress] = useState(currentRes?.streetAddress || '');
  const [unitNumber, setUnitNumber] = useState(currentRes?.unitNumber || '');
  const [residenceType, setResidenceType] = useState<ResidenceSetup['residenceType']>(currentRes?.residenceType || 'Owner');
  const [emergencyContactName, setEmergencyContactName] = useState(currentRes?.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(currentRes?.emergencyContactPhone || '');

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleSave = async () => {
    const updatedSetup: ResidenceSetup = {
      communityId: currentRes?.communityId || 'c1',
      communityName: communityName.trim(),
      zone: zone.trim(),
      streetAddress: streetAddress.trim(),
      unitNumber: unitNumber.trim(),
      residenceType,
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
    };

    setIsSaving(true);
    try {
      await updateResidence(updatedSetup);
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        handleBack();
      }, 1200);
    } catch (err: any) {
      Alert.alert('Save Error', err?.message || 'Could not save emergency contact to Firestore.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Header Row with Back Button */}
      <View style={styles.topNavRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <ArrowLeft size={20} color="#0f172a" />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerBox}>
        <Building2 size={32} color="#0284c7" />
        <Text style={styles.headerTitle}>Residence & Community Setup</Text>
        <Text style={styles.headerSub}>Configure your estate, zone/sector, and house unit details for location dispatch accuracy.</Text>
      </View>

      {/* Community / Estate Selection */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Gated Community / Estate Name</Text>
        <View style={styles.inputWrapper}>
          <Building2 size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={communityName}
            onChangeText={setCommunityName}
            placeholder="e.g. Oakridge Estate"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      {/* Zone / Sector */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Zone / Sector / District</Text>
        <View style={styles.inputWrapper}>
          <MapPin size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={zone}
            onChangeText={setZone}
            placeholder="e.g. Zone B - North Wing"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      {/* Street Address */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Street / Avenue Address</Text>
        <View style={styles.inputWrapper}>
          <Home size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={streetAddress}
            onChangeText={setStreetAddress}
            placeholder="e.g. 14 Palm Avenue"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      {/* Unit / Flat Number */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>House / Villa / Unit Number</Text>
        <View style={styles.inputWrapper}>
          <Home size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={unitNumber}
            onChangeText={setUnitNumber}
            placeholder="e.g. Block 4, Flat 12"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      {/* Residence Type Selection */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Residence Relationship</Text>
        <View style={styles.typeSelectorRow}>
          {(['Owner', 'Tenant', 'Family', 'Staff'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.typeChip, residenceType === type && styles.typeChipActive]}
              onPress={() => setResidenceType(type)}
            >
              <Text style={[styles.typeChipText, residenceType === type && styles.typeChipTextActive]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Emergency Contact */}
      <View style={styles.sectionDivider} />
      <Text style={styles.sectionTitle}>Emergency Contact Information</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Next of Kin / Contact Name</Text>
        <View style={styles.inputWrapper}>
          <UserCheck size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={emergencyContactName}
            onChangeText={setEmergencyContactName}
            placeholder="Contact Full Name"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Contact Phone Number</Text>
        <View style={styles.inputWrapper}>
          <Shield size={18} color="#94a3b8" />
          <TextInput
            style={styles.input}
            value={emergencyContactPhone}
            onChangeText={setEmergencyContactPhone}
            placeholder="+1 (555) 000-0000"
            placeholderTextColor="#64748b"
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Save Button */}
      <TouchableOpacity 
        style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]} 
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#ffffff" />
        ) : savedSuccess ? (
          <>
            <CheckCircle size={20} color="#ffffff" />
            <Text style={styles.saveBtnText}>Setup Saved!</Text>
          </>
        ) : (
          <>
            <Save size={20} color="#ffffff" />
            <Text style={styles.saveBtnText}>Save Residence Setup</Text>
          </>
        )}
      </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  topNavRow: {
    marginBottom: 12,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  backBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  headerBox: {

    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 10,
    textAlign: 'center',
  },
  headerSub: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    gap: 10,
  },
  input: {
    flex: 1,
    color: '#0f172a',
    paddingVertical: 12,
    fontSize: 14,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  typeChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  typeChipText: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '600',
  },
  typeChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 16,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  saveBtn: {
    backgroundColor: '#16a34a',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
    shadowColor: '#16a34a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  saveBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});

