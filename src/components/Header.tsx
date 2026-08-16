import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { UserRole } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { Shield, UserCheck, BarChart3, Radio, Building2, LogOut, Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface HeaderProps {
  currentRole?: UserRole;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
}) => {
  const { user, logout } = useAuth();
  const { community, activePanicAlerts } = useIncidents();
  const router = useRouter();

  const activeRole = currentRole || user?.role || 'resident';


  return (
    <View style={styles.headerContainer}>
      {/* Top Identity, Community & User Info */}
      <View style={styles.topRow}>
        <View style={styles.communityIdentity}>
          <Building2 size={22} color="#38bdf8" />
          <View style={{ flex: 1 }}>
            <Text style={styles.communityName} numberOfLines={1}>
              {user?.residence?.communityName || community.name}
            </Text>
            <Text style={styles.communitySub}>
              {user?.residence ? `${user.residence.zone} • ${user.residence.unitNumber}` : `Safety Index: ${community.safetyScore}%`}
            </Text>
          </View>
        </View>

        <View style={styles.userActions}>
          {user && (
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>
                {user.role === 'resident' ? '🏡 Resident' : user.role === 'security' ? '🛡️ Guard' : '📊 Admin'}
              </Text>
            </View>
          )}

          {activePanicAlerts.length > 0 && (
            <View style={styles.panicLiveBadge}>
              <Radio size={12} color="#ffffff" />
              <Text style={styles.panicLiveText}>SOS ({activePanicAlerts.length})</Text>
            </View>
          )}

          {user && (
            <TouchableOpacity 
              style={styles.profileChip}
              onPress={() => router.push('/(auth)/residence-setup')}
            >
              <Settings size={16} color="#64748b" />
            </TouchableOpacity>
          )}


          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <LogOut size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Header Bottom Border */}
    </View>
  );
};


const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#ffffff',
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  communityIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  communityName: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  communitySub: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 1,
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    color: '#0284c7',
    fontSize: 12,
    fontWeight: '700',
  },
  panicLiveBadge: {

    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  panicLiveText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '900',
  },
  profileChip: {
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  logoutBtn: {
    backgroundColor: '#fef2f2',
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  roleSwitcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  roleTabActive: {
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  roleTabText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  roleTabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

