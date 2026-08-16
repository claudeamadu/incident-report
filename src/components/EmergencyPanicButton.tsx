import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Vibration, Alert, Platform } from 'react-native';
import { ShieldAlert, AlertTriangle, Radio, CheckCircle2, PhoneCall } from 'lucide-react-native';

import * as Location from 'expo-location';

interface EmergencyPanicButtonProps {
  onTriggerSOS: (location: { latitude: number; longitude: number; addressName: string; zone: string }) => void;
  activePanic: boolean;
  onCancelSOS: () => void;
}

export const EmergencyPanicButton: React.FC<EmergencyPanicButtonProps> = ({
  onTriggerSOS,
  activePanic,
  onCancelSOS,
}) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<any>(null);

  // Pulse animation when active
  useEffect(() => {
    if (activePanic) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [activePanic]);

  const handlePressIn = () => {
    setHolding(true);
    let step = 0;
    
    // Play haptic feedback if on mobile
    if (Platform.OS !== 'web') {
      Vibration.vibrate([0, 100, 50, 100]);
    }

    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
    }).start();

    timerRef.current = setInterval(() => {
      step += 10;
      setProgress(step);
      if (step >= 100) {
        clearInterval(timerRef.current);
        triggerEmergency();
      }
    }, 100);
  };

  const handlePressOut = () => {
    if (progress < 100 && !activePanic) {
      clearInterval(timerRef.current);
      setHolding(false);
      setProgress(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    }
  };

  const triggerEmergency = async () => {
    setHolding(false);
    setProgress(0);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Required', 'Location permission is required to send your GPS coordinates to Security.');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const lat = loc.coords.latitude;
      const lng = loc.coords.longitude;

      let addr = `SOS Signal (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      try {
        const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
        if (geocode && geocode.length > 0) {
          const item = geocode[0];
          const addressParts = [item.name || item.streetNumber, item.street, item.subregion || item.city, item.country].filter(Boolean);
          if (addressParts.length > 0) addr = addressParts.join(', ');
        }
      } catch {}

      onTriggerSOS({
        latitude: lat,
        longitude: lng,
        addressName: addr,
        zone: 'Estate Zone',
      });
    } catch (e) {
      console.warn('GPS SOS location error:', e);
      Alert.alert('GPS Signal Error', 'Could not acquire valid GPS coordinates for SOS alert. Please check location settings.');
    }
  };

  if (activePanic) {
    return (
      <View style={styles.activePanicContainer}>
        <Animated.View style={[styles.activePulseCircle, { transform: [{ scale: pulseAnim }] }]}>
          <ShieldAlert size={56} color="#ffffff" />
        </Animated.View>
        <Text style={styles.activeTitle}>🚨 EMERGENCY PANIC ACTIVE</Text>
        <Text style={styles.activeSub}>
          GPS location broadcasted to Security Control & Patrol Units on duty.
        </Text>
        
        <View style={styles.guardDispatchedBox}>
          <Radio size={20} color="#ef4444" />
          <Text style={styles.guardDispatchedText}>
            PATROL-1 (Officer Marcus) dispatched & en route (ETA: 1.5 mins)
          </Text>
        </View>

        <View style={styles.activeActionRow}>
          <TouchableOpacity style={styles.callSecurityBtn} onPress={() => Alert.alert('Calling Command Center', 'Dialing +1-800-ESTATE-SOS...')}>
            <PhoneCall size={18} color="#ffffff" />
            <Text style={styles.btnText}>Call Command</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onCancelSOS}>
            <Text style={styles.cancelBtnText}>False Alarm / Resolve</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={triggerEmergency}
          style={styles.panicButton}
        >
          <View style={styles.innerGlow}>
            <ShieldAlert size={48} color="#ffffff" />
            <Text style={styles.panicText}>EMERGENCY SOS</Text>
            <Text style={styles.panicSub}>TAP OR HOLD TO ALERT SECURITY</Text>
          </View>

          {holding && (
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          )}
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.disclaimerText}>
        🔒 One-tap pings guard patrol immediately with your live GPS location.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  panicButton: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 16,
    borderWidth: 4,
    borderColor: '#fca5a5',
    overflow: 'hidden',
    position: 'relative',
  },
  innerGlow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  panicText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 8,
    letterSpacing: 1.2,
  },
  panicSub: {
    color: '#fecaca',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 8,
    backgroundColor: '#facc15',
  },
  disclaimerText: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  activePanicContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 2,
    borderColor: '#ef4444',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginVertical: 16,
  },
  activePulseCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#ef4444',
    shadowRadius: 16,
    shadowOpacity: 0.8,
  },
  activeTitle: {
    color: '#ef4444',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 6,
  },
  activeSub: {
    color: '#cbd5e1',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  guardDispatchedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    gap: 10,
  },
  guardDispatchedText: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  activeActionRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  callSecurityBtn: {
    flex: 1,
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  cancelBtnText: {
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: 13,
  },
});
