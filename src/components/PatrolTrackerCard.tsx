import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PatrolCheckpoint } from '@/types';
import { ShieldCheck, MapPin, Clock, QrCode, CheckCircle2, AlertOctagon } from 'lucide-react-native';

interface PatrolTrackerCardProps {
  checkpoint: PatrolCheckpoint;
  onVerifyCheckpoint: (checkpointId: string) => void;
}

export const PatrolTrackerCard: React.FC<PatrolTrackerCardProps> = ({
  checkpoint,
  onVerifyCheckpoint,
}) => {
  const isVerified = checkpoint.status === 'VERIFIED';
  const isFlagged = checkpoint.status === 'FLAGGED';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.codeBadge}>
          <Text style={styles.codeText}>{checkpoint.code}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            isVerified ? styles.bgVerified : isFlagged ? styles.bgFlagged : styles.bgPending,
          ]}
        >
          {isVerified ? (
            <CheckCircle2 size={12} color="#10b981" />
          ) : isFlagged ? (
            <AlertOctagon size={12} color="#f59e0b" />
          ) : (
            <Clock size={12} color="#94a3b8" />
          )}
          <Text
            style={[
              styles.statusText,
              isVerified ? styles.textVerified : isFlagged ? styles.textFlagged : styles.textPending,
            ]}
          >
            {checkpoint.status}
          </Text>
        </View>
      </View>

      <Text style={styles.name}>{checkpoint.name}</Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={13} color="#94a3b8" />
          <Text style={styles.metaText}>{checkpoint.zone}</Text>
        </View>

        {checkpoint.lastCheckedTime && (
          <View style={styles.metaItem}>
            <Clock size={13} color="#94a3b8" />
            <Text style={styles.metaText}>Last: {checkpoint.lastCheckedTime}</Text>
          </View>
        )}
      </View>

      {checkpoint.lastCheckedGuard && (
        <Text style={styles.guardLoggedText}>
          Logged by: {checkpoint.lastCheckedGuard}
        </Text>
      )}

      <TouchableOpacity
        style={[styles.scanBtn, isVerified && styles.scanBtnDisabled]}
        onPress={() => onVerifyCheckpoint(checkpoint.id)}
        disabled={isVerified}
      >
        <QrCode size={16} color="#ffffff" />
        <Text style={styles.scanBtnText}>
          {isVerified ? 'Checkpoint Logged Today' : 'Scan NFC / Check-in Checkpoint'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codeBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  codeText: {
    color: '#0284c7',
    fontSize: 11,
    fontWeight: '800',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bgVerified: { backgroundColor: '#dcfce7' },
  bgFlagged: { backgroundColor: '#fef3c7' },
  bgPending: { backgroundColor: '#f1f5f9' },

  textVerified: { color: '#16a34a' },
  textFlagged: { color: '#d97706' },
  textPending: { color: '#64748b' },
  statusText: { fontSize: 11, fontWeight: '800' },

  name: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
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
  guardLoggedText: {
    color: '#94a3b8',
    fontSize: 11,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  scanBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  scanBtnDisabled: {
    backgroundColor: '#cbd5e1',
    opacity: 0.8,
  },
  scanBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});

