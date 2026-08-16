import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Incident, PatrolCheckpoint, PanicAlert } from '../types';
import { IncidentCard } from '../components/IncidentCard';
import { PatrolTrackerCard } from '../components/PatrolTrackerCard';
import { IncidentMap } from '../components/IncidentMap';
import { Shield, Radio, CheckCircle, Navigation, QrCode, PhoneCall, AlertTriangle } from 'lucide-react-native';

import { useAuth } from '../context/AuthContext';

interface SecurityPatrolScreenProps {
  incidents: Incident[];
  checkpoints: PatrolCheckpoint[];
  panicAlerts: PanicAlert[];
  onUpdateStatus: (incidentId: string, status: Incident['status']) => void;
  onVerifyCheckpoint: (checkpointId: string) => void;
  onSelectIncident: (incident: Incident) => void;
  onResolvePanic: () => void;
}

export const SecurityPatrolScreen: React.FC<SecurityPatrolScreenProps> = ({
  incidents,
  checkpoints,
  panicAlerts,
  onUpdateStatus,
  onVerifyCheckpoint,
  onSelectIncident,
  onResolvePanic,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'DISPATCH' | 'PATROL_TOUR' | 'MAP'>('DISPATCH');

  const pendingIncidents = incidents.filter((i) => i.status !== 'RESOLVED');
  const activePanic = panicAlerts.find((p) => p.isActive);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Security Command Status Banner */}
      <View style={styles.commandBanner}>
        <View style={styles.onDutyInfo}>
          <Shield size={20} color="#3b82f6" />
          <View>
            <Text style={styles.guardName}>{user?.name || 'Security Officer'} ({user?.callsign || user?.badgeNumber || 'PATROL-ON-DUTY'})</Text>
            <Text style={styles.dutyStatus}>🟢 Active Patrol • {user?.residence?.zone || 'Estate Sector'}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.quickScanTopBtn}
          onPress={() => {
            const nextPending = checkpoints.find((c) => c.status !== 'VERIFIED');
            if (nextPending) {
              onVerifyCheckpoint(nextPending.id);
              Alert.alert('Checkpoint Scanned', `${nextPending.code} verified! GPS logged.`);
            } else {
              Alert.alert('All Checked', 'All patrol checkpoints are fully verified!');
            }
          }}
        >
          <QrCode size={16} color="#ffffff" />
          <Text style={styles.quickScanText}>Scan CP</Text>
        </TouchableOpacity>
      </View>

      {/* Emergency Flash Alert Box if SOS active */}
      {activePanic && (
        <View style={styles.emergencyFlashBox}>
          <View style={styles.emergencyFlashHeader}>
            <Radio size={20} color="#ffffff" />
            <Text style={styles.emergencyFlashTitle}>🚨 CRITICAL SOS DISPATCH RECEIVED</Text>
          </View>
          <Text style={styles.emergencyFlashDetails}>
            Resident: <Text style={{ fontWeight: '800' }}>{activePanic.residentName}</Text> ({activePanic.unitNumber})
          </Text>
          <Text style={styles.emergencyFlashDetails}>Location: {activePanic.location.addressName}</Text>

          <View style={styles.emergencyFlashBtnRow}>
            <TouchableOpacity style={styles.dispatchResponseBtn} onPress={() => Alert.alert('Navigating', 'GPS Turn-by-turn route loaded to Villa 14...')}>
              <Navigation size={14} color="#ffffff" />
              <Text style={styles.btnText}>Start Turn-by-Turn GPS</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resolvePanicBtn} onPress={onResolvePanic}>
              <Text style={styles.btnText}>Clear Alert</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Sub-Navigation Tabs */}
      <View style={styles.subNav}>
        <TouchableOpacity
          style={[styles.navTab, activeTab === 'DISPATCH' && styles.navTabActive]}
          onPress={() => setActiveTab('DISPATCH')}
        >
          <Radio size={14} color={activeTab === 'DISPATCH' ? '#ffffff' : '#94a3b8'} />
          <Text style={[styles.navTabText, activeTab === 'DISPATCH' && styles.navTabTextActive]}>
            Dispatch Queue ({pendingIncidents.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navTab, activeTab === 'PATROL_TOUR' && styles.navTabActive]}
          onPress={() => setActiveTab('PATROL_TOUR')}
        >
          <Shield size={14} color={activeTab === 'PATROL_TOUR' ? '#ffffff' : '#94a3b8'} />
          <Text style={[styles.navTabText, activeTab === 'PATROL_TOUR' && styles.navTabTextActive]}>
            Digital Guard Tour
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navTab, activeTab === 'MAP' && styles.navTabActive]}
          onPress={() => setActiveTab('MAP')}
        >
          <Navigation size={14} color={activeTab === 'MAP' ? '#ffffff' : '#94a3b8'} />
          <Text style={[styles.navTabText, activeTab === 'MAP' && styles.navTabTextActive]}>
            Patrol Radar
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Tab Content Area */}
      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollInner}>
        {activeTab === 'DISPATCH' && (
          <View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Active Emergency Dispatch Queue</Text>
              <Text style={styles.sectionSub}>Tap incident for route & responder timeline</Text>
            </View>

            {pendingIncidents.length === 0 ? (
              <View style={styles.emptyDispatch}>
                <CheckCircle size={32} color="#10b981" />
                <Text style={styles.emptyText}>Dispatch Queue Clear</Text>
              </View>
            ) : (
              pendingIncidents.map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  role="security"
                  onSelect={onSelectIncident}
                  onUpdateStatus={onUpdateStatus}
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'PATROL_TOUR' && (
          <View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Guard Tour Checkpoint Logging</Text>
              <Text style={styles.sectionSub}>NFC & GPS verified checkpoint scans</Text>
            </View>

            {checkpoints.map((checkpoint) => (
              <PatrolTrackerCard
                key={checkpoint.id}
                checkpoint={checkpoint}
                onVerifyCheckpoint={onVerifyCheckpoint}
              />
            ))}
          </View>
        )}

        {activeTab === 'MAP' && (
          <View>
            <IncidentMap
              incidents={incidents}
              checkpoints={checkpoints}
              onSelectIncident={onSelectIncident}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  commandBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  onDutyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guardName: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  dutyStatus: {
    color: '#16a34a',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  quickScanTopBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  quickScanText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  emergencyFlashBox: {
    backgroundColor: '#ef4444',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    shadowColor: '#ef4444',
    shadowRadius: 10,
    shadowOpacity: 0.3,
  },
  emergencyFlashHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  emergencyFlashTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  emergencyFlashDetails: {
    color: '#fecaca',
    fontSize: 12,
    marginBottom: 2,
  },
  emergencyFlashBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  dispatchResponseBtn: {
    flex: 1,
    backgroundColor: '#0f172a',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  resolvePanicBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 10,
  },
  btnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  subNav: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
  },
  navTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  navTabActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  navTabText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
  },
  navTabTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitleRow: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
  },
  sectionSub: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  emptyDispatch: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyText: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '700',
  },
});

