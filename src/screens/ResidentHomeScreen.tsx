import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmergencyPanicButton } from '../components/EmergencyPanicButton';
import { IncidentCard } from '../components/IncidentCard';
import { IncidentMap } from '../components/IncidentMap';
import { Incident, PatrolCheckpoint, Announcement, UserRole } from '../types';
import { PlusCircle, ShieldAlert, FileText, Bell, PhoneCall, CheckCircle } from 'lucide-react-native';

interface ResidentHomeScreenProps {
  incidents: Incident[];
  checkpoints: PatrolCheckpoint[];
  announcements: Announcement[];
  activePanic: boolean;
  onTriggerSOS: (loc: any) => void;
  onCancelSOS: () => void;
  onOpenReportModal: () => void;
  onSelectIncident: (incident: Incident) => void;
}

export const ResidentHomeScreen: React.FC<ResidentHomeScreenProps> = ({
  incidents,
  checkpoints,
  announcements,
  activePanic,
  onTriggerSOS,
  onCancelSOS,
  onOpenReportModal,
  onSelectIncident,
}) => {
  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Panic Emergency Button Area */}
      <EmergencyPanicButton
        activePanic={activePanic}
        onTriggerSOS={onTriggerSOS}
        onCancelSOS={onCancelSOS}
      />

      {/* Quick Action Button for Reporting Incident */}
      <View style={styles.actionBanner}>
        <View style={styles.actionBannerTextCol}>
          <Text style={styles.actionTitle}>See Something Suspicious?</Text>
          <Text style={styles.actionSub}>Report non-emergency incidents with photos & location.</Text>
        </View>

        <TouchableOpacity style={styles.reportBtn} onPress={onOpenReportModal}>
          <PlusCircle size={18} color="#ffffff" />
          <Text style={styles.reportBtnText}>New Report</Text>
        </TouchableOpacity>
      </View>

      {/* Interactive Estate Radar Map */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Estate Safety Radar & Patrols</Text>
        <Text style={styles.sectionBadge}>{checkpoints.length} Checkpoints</Text>
      </View>
      <IncidentMap
        incidents={incidents}
        checkpoints={checkpoints}
        onSelectIncident={onSelectIncident}
      />

      {/* Active Incidents Feed */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Active Incident Feed</Text>
        <Text style={styles.sectionBadge}>{activeIncidents.length} Active</Text>
      </View>

      {activeIncidents.length === 0 ? (
        <View style={styles.emptyBox}>
          <CheckCircle size={36} color="#22c55e" />
          <Text style={styles.emptyTitle}>All Clear in the Estate</Text>
          <Text style={styles.emptySub}>No active security threats or incidents reported currently.</Text>
        </View>
      ) : (
        activeIncidents.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            role="resident"
            onSelect={onSelectIncident}
          />
        ))
      )}

      {/* Community Emergency Contacts */}
      <View style={styles.contactsCard}>
        <Text style={styles.contactsTitle}>Direct Emergency Contacts</Text>
        <View style={styles.contactRow}>
          <TouchableOpacity style={styles.contactChip}>
            <PhoneCall size={14} color="#38bdf8" />
            <Text style={styles.contactChipText}>Gatehouse: Ext 101</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactChip}>
            <PhoneCall size={14} color="#ef4444" />
            <Text style={styles.contactChipText}>Patrol Lead: +1-555-8899</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  actionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionBannerTextCol: {
    flex: 1,
    marginRight: 12,
  },
  actionTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  actionSub: {
    color: '#64748b',
    fontSize: 12,
  },
  reportBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  reportBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '800',
  },
  sectionBadge: {
    color: '#0284c7',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  contactsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  contactsTitle: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 10,
  },
  contactChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  contactChipText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
  },
});

