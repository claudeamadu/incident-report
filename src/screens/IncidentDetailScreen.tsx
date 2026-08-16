import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, TextInput, Alert, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Incident, UserRole } from '../types';
import { Shield, MapPin, Clock, ArrowLeft, PhoneCall, CheckCircle2, User, AlertTriangle, Send, X } from 'lucide-react-native';

interface IncidentDetailScreenProps {
  incident: Incident;
  role?: UserRole;
  userRole?: UserRole;
  onBack?: () => void;
  onClose?: () => void;
  onUpdateStatus: (incidentId: string, status: Incident['status'], note?: string) => void;
}

const LIFECYCLE_STEPS: Incident['status'][] = ['REPORTED', 'DISPATCHED', 'ON_SCENE', 'RESOLVED'];

export const IncidentDetailScreen: React.FC<IncidentDetailScreenProps> = ({
  incident,
  role,
  userRole,
  onBack,
  onClose,
  onUpdateStatus,
}) => {
  const activeRole = userRole || role || 'resident';
  const handleBack = onBack || onClose || (() => {});

  const [resolutionNote, setResolutionNote] = useState('');

  const currentStepIndex = LIFECYCLE_STEPS.indexOf(
    incident.status === 'DISMISSED' ? 'REPORTED' : incident.status
  );

  const handleAddTimelineNote = () => {
    if (!resolutionNote.trim()) return;
    onUpdateStatus(incident.id, incident.status, resolutionNote);
    setResolutionNote('');
    Alert.alert('Note Added', 'Incident timeline updated!');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={handleBack}
          activeOpacity={0.7}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <ArrowLeft size={18} color="#0f172a" />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          Incident #{incident.id.length > 10 ? `${incident.id.slice(0, 8)}...` : incident.id}
        </Text>

        <TouchableOpacity 
          style={styles.closeHeaderBtn} 
          onPress={handleBack}
          activeOpacity={0.7}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <X size={18} color="#0f172a" />
        </TouchableOpacity>
      </View>


      <ScrollView style={styles.content} contentContainerStyle={styles.scrollInner}>
        {/* Status Lifecycle Progress Bar */}
        <View style={styles.statusProgressCard}>
          <Text style={styles.progressTitle}>Real-time Incident Lifecycle</Text>
          <View style={styles.progressRow}>
            {LIFECYCLE_STEPS.map((step, idx) => {
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <React.Fragment key={step}>
                  <View style={styles.stepColumn}>
                    <View
                      style={[
                        styles.stepDot,
                        isCompleted && styles.stepDotCompleted,
                        isCurrent && styles.stepDotCurrent,
                      ]}
                    >
                      <Text style={styles.stepNum}>{idx + 1}</Text>
                    </View>
                    <Text style={[styles.stepLabel, isCompleted && styles.stepLabelActive]}>
                      {step.replace('_', ' ')}
                    </Text>
                  </View>
                  {idx < LIFECYCLE_STEPS.length - 1 && (
                    <View
                      style={[
                        styles.stepLine,
                        idx < currentStepIndex && styles.stepLineActive,
                      ]}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </View>
        </View>

        {/* Incident Summary Header */}
        <View style={styles.summaryCard}>
          <View style={styles.categoryBadge}>
            <AlertTriangle size={14} color="#f97316" />
            <Text style={styles.categoryText}>{incident.category}</Text>
            <Text style={styles.urgencyText}>• {incident.urgency}</Text>
          </View>

          <Text style={styles.incidentTitle}>{incident.title}</Text>

          <View style={styles.metaRow}>
            <MapPin size={14} color="#38bdf8" />
            <Text style={styles.metaText}>{incident.location.addressName} ({incident.location.zone})</Text>
          </View>

          <View style={styles.metaRow}>
            <Clock size={14} color="#94a3b8" />
            <Text style={styles.metaText}>Reported: {incident.createdAt}</Text>
          </View>

          <Text style={styles.descriptionHeader}>Report Details:</Text>
          <Text style={styles.descriptionBody}>{incident.description}</Text>

          {/* Photo Evidence */}
          {incident.photoUri && (
            <View style={styles.mediaContainer}>
              <Text style={styles.mediaHeader}>Attached Evidence Photo:</Text>
              <Image source={{ uri: incident.photoUri }} style={styles.mediaImage} />
            </View>
          )}
        </View>

        {/* Assigned Guard Contact Card */}
        {incident.assignedGuard ? (
          <View style={styles.guardCard}>
            <View style={styles.guardHeader}>
              <Shield size={20} color="#3b82f6" />
              <View>
                <Text style={styles.guardTitle}>Assigned Security Responder</Text>
                <Text style={styles.guardName}>
                  {incident.assignedGuard.name} ({incident.assignedGuard.callsign})
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.callGuardBtn}
              onPress={() => Alert.alert('Calling Guard', `Dialing ${incident.assignedGuard?.phone}...`)}
            >
              <PhoneCall size={16} color="#ffffff" />
              <Text style={styles.callBtnText}>Call Guard ({incident.assignedGuard.phone})</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.guardCard}>
            <User size={20} color="#94a3b8" />
            <View>
              <Text style={styles.guardTitle}>Reporter Contact</Text>
              <Text style={styles.guardName}>
                {incident.reportedBy.name} ({incident.reportedBy.unitNumber})
              </Text>
            </View>
          </View>
        )}

        {/* Timeline Log */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Incident Audit & Response Timeline</Text>
          {incident.timeline.map((entry, idx) => (
            <View key={idx} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineBody}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineStatus}>{entry.status}</Text>
                  <Text style={styles.timelineTime}>{entry.timestamp}</Text>
                </View>
                <Text style={styles.timelineNote}>{entry.note}</Text>
                <Text style={styles.timelineAuthor}>Updated by: {entry.updatedBy}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Action update input for security */}
        {activeRole === 'security' && (
          <View style={styles.noteInputCard}>

            <Text style={styles.noteInputTitle}>Add Guard Log Update / Note</Text>
            <View style={styles.noteInputRow}>
              <TextInput
                style={styles.noteInput}
                placeholder="Type update or resolution note..."
                placeholderTextColor="#64748b"
                value={resolutionNote}
                onChangeText={setResolutionNote}
              />
              <TouchableOpacity style={styles.sendNoteBtn} onPress={handleAddTimelineNote}>
                <Send size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        {/* Bottom Back Button */}
        <TouchableOpacity style={styles.bottomBackBtn} onPress={handleBack} activeOpacity={0.8}>
          <ArrowLeft size={18} color="#0f172a" />
          <Text style={styles.bottomBackBtnText}>Back to Dashboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 12,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  backBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  closeHeaderBtn: {
    padding: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  headerTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  bottomBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginTop: 20,
    marginBottom: 10,
  },
  bottomBackBtnText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  headerRightPlaceholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  scrollInner: {
    padding: 16,
    paddingBottom: 40,
  },
  statusProgressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  progressTitle: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 14,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepColumn: {
    alignItems: 'center',
    width: 65,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepDotCompleted: {
    backgroundColor: '#16a34a',
  },
  stepDotCurrent: {
    backgroundColor: '#2563eb',
    borderWidth: 2,
    borderColor: '#93c5fd',
  },
  stepNum: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  stepLabel: {
    color: '#94a3b8',
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  stepLabelActive: {
    color: '#0f172a',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#e2e8f0',
    marginTop: -16,
  },
  stepLineActive: {
    backgroundColor: '#16a34a',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  categoryText: {
    color: '#ea580c',
    fontSize: 12,
    fontWeight: '800',
  },
  urgencyText: {
    color: '#64748b',
    fontSize: 12,
  },
  incidentTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  metaText: {
    color: '#64748b',
    fontSize: 12,
  },
  descriptionHeader: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  descriptionBody: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
  },
  mediaContainer: {
    marginTop: 14,
  },
  mediaHeader: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  mediaImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  guardCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  guardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  guardTitle: {
    color: '#64748b',
    fontSize: 11,
  },
  guardName: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  callGuardBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  callBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  timelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  timelineTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 14,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563eb',
    marginTop: 4,
  },
  timelineBody: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  timelineStatus: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700',
  },
  timelineTime: {
    color: '#64748b',
    fontSize: 10,
  },
  timelineNote: {
    color: '#334155',
    fontSize: 12,
    marginTop: 2,
  },
  timelineAuthor: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  noteInputCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  noteInputTitle: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  noteInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  noteInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    fontSize: 13,
  },
  sendNoteBtn: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
});

