import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { Shield, User, Lock, Mail, Phone, Building2, MapPin, Home, ArrowRight, ArrowLeft, LogIn } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function RegisterScreen() {
  const { register, loading } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  
  // Step 1 - Profile & Role
  const [role, setRole] = useState<UserRole>('resident');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');

  // Step 2 - Residence & Area Setup
  const [communityName, setCommunityName] = useState('');
  const [zone, setZone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [unitNumber, setUnitNumber] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  const handleNextStepOrComplete = async () => {
    setErrorMessage('');
    if (!email.trim() || !password.trim() || !name.trim()) {
      setErrorMessage('Please fill in your Name, Email, and Password.');
      return;
    }

    if (role === 'resident') {
      setStep(2);
    } else {
      // Security Guards & Admins register directly without residence setup
      await handleRegisterComplete();
    }
  };

  const handleRegisterComplete = async () => {
    setErrorMessage('');
    try {
      await register(
        {
          name: name.trim() || (role === 'security' ? 'Officer Guard' : role === 'admin' ? 'Admin Officer' : 'Resident User'),
          email: email.trim(),
          password,
          phone: phone.trim() || '+1 (555) 123-4567',
          role,
          callsign: role === 'security' ? (callsign.trim() || 'Patrol Unit 1') : undefined,
          badgeNumber: role === 'security' ? (badgeNumber.trim() || 'SEC-9901') : undefined,
        },
        role === 'resident'
          ? {
              communityId: 'c1',
              communityName: communityName.trim() || 'Oakridge Estate',
              zone: zone.trim() || 'Zone B',
              streetAddress: streetAddress.trim() || '14 Palm Avenue',
              unitNumber: unitNumber.trim() || 'Unit 101',
              residenceType: 'Owner',
            }
          : undefined
      );

      router.replace('/');
    } catch (err: any) {
      let msg = err.message || 'Registration failed. Please check your information.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email address is already registered. Please log in instead.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password must be at least 6 characters long.';
      }
      setErrorMessage(msg);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView contentContainerStyle={styles.content}>
        {/* Top Navigation Row */}
        <TouchableOpacity 
          style={styles.topBackBtn}
          onPress={() => {
            if (step === 2) {
              setStep(1);
            } else if (router.canGoBack()) {
              router.back();
            } else {
              router.push('/(auth)/login');
            }
          }}
        >
          <ArrowLeft size={18} color="#0f172a" />
          <Text style={styles.topBackText}>{step === 2 ? 'Back to Step 1' : 'Back to Login'}</Text>
        </TouchableOpacity>

        {/* Header Branding */}
        <View style={styles.brandBox}>
          <Shield size={44} color="#0284c7" />
          <Text style={styles.appName}>Community Safety Network</Text>
          <Text style={styles.appSub}>Account Registration & Role Assignment</Text>
        </View>

        {/* Error Message Alert */}
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Step Indicator (Only for Residents) */}
        {role === 'resident' && (
          <View style={styles.stepIndicatorRow}>
            <TouchableOpacity 
              style={[styles.stepPill, step === 1 && styles.stepPillActive]} 
              onPress={() => setStep(1)}
            >
              <Text style={[styles.stepText, step === 1 && styles.stepTextActive]}>1. Profile & Role</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.stepPill, step === 2 && styles.stepPillActive]} 
              onPress={() => setStep(2)}
            >
              <Text style={[styles.stepText, step === 2 && styles.stepTextActive]}>2. Residence Setup</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 ? (
          <View>
            {/* Role Selection Card */}
            <Text style={styles.sectionLabel}>Select Your Account Type</Text>
            <View style={styles.roleGrid}>
              <TouchableOpacity
                style={[styles.roleCard, role === 'resident' && styles.roleCardActive]}
                onPress={() => setRole('resident')}
              >
                <User size={24} color={role === 'resident' ? '#0284c7' : '#64748b'} />
                <Text style={[styles.roleCardTitle, role === 'resident' && styles.roleCardTitleActive]}>
                  Resident
                </Text>
                <Text style={styles.roleCardSub}>Homeowner / Tenant with Residence Setup</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleCard, role === 'security' && styles.roleCardActive]}
                onPress={() => setRole('security')}
              >
                <Shield size={24} color={role === 'security' ? '#0284c7' : '#64748b'} />
                <Text style={[styles.roleCardTitle, role === 'security' && styles.roleCardTitleActive]}>
                  Security Guard
                </Text>
                <Text style={styles.roleCardSub}>Assigned by Admin or Resident (No Residence Setup)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleCard, role === 'admin' && styles.roleCardActive]}
                onPress={() => setRole('admin')}
              >
                <Building2 size={24} color={role === 'admin' ? '#0284c7' : '#64748b'} />
                <Text style={[styles.roleCardTitle, role === 'admin' && styles.roleCardTitleActive]}>
                  Admin Manager
                </Text>
                <Text style={styles.roleCardSub}>Estate Safety Administrator (No Residence Setup)</Text>
              </TouchableOpacity>
            </View>

            {/* Profile Fields */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <User size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Eleanor Vance"
                  placeholderTextColor="#94a3b8"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <Mail size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputWrapper}>
                <Phone size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
            </View>


            {role === 'security' && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Security Callsign</Text>
                  <View style={styles.inputWrapper}>
                    <Shield size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. PATROL-ALPHA-1"
                      placeholderTextColor="#94a3b8"
                      value={callsign}
                      onChangeText={setCallsign}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Badge Number</Text>
                  <View style={styles.inputWrapper}>
                    <Shield size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. SEC-8849"
                      placeholderTextColor="#94a3b8"
                      value={badgeNumber}
                      onChangeText={setBadgeNumber}
                    />
                  </View>
                </View>
              </>
            )}

            <TouchableOpacity 
              style={[styles.primaryBtn, loading && styles.btnDisabled]} 
              onPress={handleNextStepOrComplete}
              disabled={loading}
            >
              <Text style={styles.primaryBtnText}>
                {loading 
                  ? 'Processing...' 
                  : role === 'resident' 
                  ? 'Continue to Residence Setup' 
                  : `Complete ${role.toUpperCase()} Registration`}
              </Text>
              <ArrowRight size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            {/* Step 2 Residence & Area (Resident Only) */}
            <Text style={styles.sectionLabel}>Residence & Community Details</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Community / Estate Name</Text>
              <View style={styles.inputWrapper}>
                <Building2 size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  value={communityName}
                  onChangeText={setCommunityName}
                  placeholder="Estate Name"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Zone / Sector / Area</Text>
              <View style={styles.inputWrapper}>
                <MapPin size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  value={zone}
                  onChangeText={setZone}
                  placeholder="e.g. Zone B - West Wing"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Street / Avenue Address</Text>
              <View style={styles.inputWrapper}>
                <Home size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  value={streetAddress}
                  onChangeText={setStreetAddress}
                  placeholder="Street Address"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>House / Villa / Unit No</Text>
              <View style={styles.inputWrapper}>
                <Home size={18} color="#64748b" />
                <TextInput
                  style={styles.input}
                  value={unitNumber}
                  onChangeText={setUnitNumber}
                  placeholder="Unit / Flat No"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.primaryBtn, loading && styles.btnDisabled]} 
              onPress={handleRegisterComplete}
              disabled={loading}
            >
              <Text style={styles.primaryBtnText}>{loading ? 'Creating Account...' : 'Complete Registration'}</Text>
              <ArrowRight size={18} color="#ffffff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(1)} disabled={loading}>
              <Text style={styles.secondaryBtnText}>Back to Profile Step</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity 
          style={styles.loginLink}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.loginLinkText}>
            Already have an account? <Text style={{ color: '#2563eb', fontWeight: '700' }}>Log In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingTop: 20,
    paddingBottom: 40,
  },
  topBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  topBackText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
  },
  appSub: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  stepPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  stepPillActive: {
    backgroundColor: '#2563eb',
  },
  stepText: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '600',
  },
  stepTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  sectionLabel: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  roleGrid: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 20,
  },
  roleCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  roleCardActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  roleCardTitle: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  roleCardTitleActive: {
    color: '#2563eb',
  },
  roleCardSub: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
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
  primaryBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 10,
  },
  btnDisabled: {
    backgroundColor: '#cbd5e1',
    opacity: 0.8,
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  secondaryBtnText: {
    color: '#64748b',
    fontSize: 13,
  },
  loginLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  loginLinkText: {
    color: '#64748b',
    fontSize: 13,
  },
});

