import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Incident, UserRole } from '../types';
import { MapPin, Shield, Clock, AlertTriangle, ChevronRight, User, CheckCircle, Flame, AlertCircle } from 'lucide-react-native';

interface IncidentCardProps {
  incident: Incident;
  role: UserRole;
  onSelect: (incident: Incident) => void;
  onUpdateStatus?: (incidentId: string, status: Incident['status']) => void;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  role,
  onSelect,
  onUpdateStatus,
}) => {
  const getUrgencyColor = (urgency: Incident['urgency']) => {
    switch (urgency) {
      case 'CRITICAL_SOS':
        return '#ef4444';
      case 'HIGH':
        return '#f97316';
      case 'MEDIUM':
        return '#eab308';
      case 'LOW':
      default:
        return '#3b82f6';
    }
  };

  const getStatusBadge = (status: Incident['status']) => {
    switch (status) {
      case 'REPORTED':
      case 'SUBMITTED':
        return { label: 'REPORTED', bg: '#fef3c7', text: '#d97706' };
      case 'DISPATCHED':
        return { label: 'DISPATCHED', bg: '#dbeafe', text: '#2563eb' };
      case 'ACCEPTED':
        return { label: 'ACCEPTED', bg: '#e0e7ff', text: '#4338ca' };
      case 'RESPONDING':
        return { label: 'RESPONDING', bg: '#fae8ff', text: '#c026d3' };
      case 'ON_SCENE':
        return { label: 'ON SCENE', bg: '#f3e8ff', text: '#9333ea' };
      case 'INVESTIGATING':
        return { label: 'INVESTIGATING', bg: '#fed7aa', text: '#ea580c' };
      case 'RESOLVED':
        return { label: 'RESOLVED', bg: '#dcfce7', text: '#16a34a' };
      case 'CLOSED':
        return { label: 'CLOSED', bg: '#f1f5f9', text: '#475569' };
      case 'ESCALATED':
        return { label: 'ESCALATED', bg: '#fee2e2', text: '#dc2626' };
      case 'DISMISSED':
      default:
        return { label: 'DISMISSED', bg: '#f1f5f9', text: '#64748b' };
    }
  };

  const statusBadge = getStatusBadge(incident.status);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onSelect(incident)}
      style={styles.cardContainer}
    >
      {/* Top Header Row */}
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <AlertCircle size={14} color={getUrgencyColor(incident.urgency)} />
          <Text style={styles.categoryText}>{incident.category}</Text>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: statusBadge.bg }]}>
          <Text style={[styles.statusText, { color: statusBadge.text }]}>
            {statusBadge.label}
          </Text>
        </View>
      </View>

      {/* Main Title & Description */}
      <Text style={styles.title} numberOfLines={2}>
        {incident.title}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {incident.description}
      </Text>

      {/* Optional Photo Attachment */}
      {incident.photoUri && (
        <Image source={{ uri: incident.photoUri }} style={styles.imageThumbnail} />
      )}

      {/* Location & Reported Info */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={13} color="#94a3b8" />
          <Text style={styles.metaText}>{incident.location.addressName}</Text>
        </View>

        <View style={styles.metaItem}>
          <Clock size={13} color="#94a3b8" />
          <Text style={styles.metaText}>{incident.createdAt}</Text>
        </View>
      </View>

      {/* Guard Assignment / Reporter Info */}
      <View style={styles.footerRow}>
        {incident.assignedGuard ? (
          <View style={styles.guardInfo}>
            <Shield size={14} color="#2563eb" />
            <Text style={styles.guardText}>
              Assigned: {incident.assignedGuard.callsign} ({incident.assignedGuard.name})
            </Text>
          </View>
        ) : (
          <View style={styles.guardInfo}>
            <User size={14} color="#94a3b8" />
            <Text style={styles.reporterText}>
              By {incident.reportedBy.name} ({incident.reportedBy.unitNumber})
            </Text>
          </View>
        )}

        <View style={styles.detailsArrow}>
          <Text style={styles.detailsText}>View Details</Text>
          <ChevronRight size={16} color="#64748b" />
        </View>
      </View>

      {/* Security Role Quick Actions */}
      {role === 'security' && incident.status !== 'RESOLVED' && incident.status !== 'CLOSED' && onUpdateStatus && (
        <View style={styles.quickActionRow}>
          {(incident.status === 'REPORTED' || incident.status === 'SUBMITTED' || incident.status === 'DISPATCHED') && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#2563eb' }]}
              onPress={(e) => {
                e.stopPropagation();
                onUpdateStatus(incident.id, 'ACCEPTED');
              }}
            >
              <Text style={styles.actionBtnText}>Accept & Respond</Text>
            </TouchableOpacity>
          )}

          {incident.status === 'ACCEPTED' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#7c3aed' }]}
              onPress={(e) => {
                e.stopPropagation();
                onUpdateStatus(incident.id, 'ON_SCENE');
              }}
            >
              <Text style={styles.actionBtnText}>Mark On Scene</Text>
            </TouchableOpacity>
          )}

          {incident.status === 'ON_SCENE' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#16a34a' }]}
              onPress={(e) => {
                e.stopPropagation();
                onUpdateStatus(incident.id, 'RESOLVED');
              }}
            >
              <Text style={styles.actionBtnText}>Resolve Incident</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  categoryText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  imageThumbnail: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#f1f5f9',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: '#64748b',
    fontSize: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guardText: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '600',
  },
  reporterText: {
    color: '#475569',
    fontSize: 12,
  },
  detailsArrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailsText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  quickActionRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  actionBtn: {
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});

