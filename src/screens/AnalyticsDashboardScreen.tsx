import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Incident, Community } from '@/types';
import { BarChart3, ShieldCheck, Clock, AlertTriangle, TrendingUp, DollarSign, Users, Award, CheckCircle } from 'lucide-react-native';

interface AnalyticsDashboardScreenProps {
  community: Community;
  incidents: Incident[];
}

export const AnalyticsDashboardScreen: React.FC<AnalyticsDashboardScreenProps> = ({
  community,
  incidents,
}) => {
  const totalIncidents = incidents.length;
  const resolvedCount = incidents.filter((i) => i.status === 'RESOLVED').length;
  const activeCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  const zoneCounts: Record<string, number> = {};
  incidents.forEach((inc) => {
    const z = inc.location?.zone || 'Zone B';
    zoneCounts[z] = (zoneCounts[z] || 0) + 1;
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Overview Banner */}
      <View style={styles.overviewBanner}>
        <View style={styles.overviewHeader}>
          <BarChart3 size={22} color="#38bdf8" />
          <Text style={styles.overviewTitle}>Community Security Intelligence</Text>
        </View>
        <Text style={styles.overviewSub}>
          Real-time incident analytics, patrol frequencies, & estate safety metrics.
        </Text>
      </View>

      {/* Top Key Performance Indicators (KPI Grid) */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <ShieldCheck size={18} color="#22c55e" />
            <Text style={styles.kpiValue}>{community.safetyScore}%</Text>
          </View>
          <Text style={styles.kpiLabel}>Safety Index</Text>
          <Text style={styles.kpiTrend}>+2% vs last month</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Clock size={18} color="#38bdf8" />
            <Text style={styles.kpiValue}>2.1m</Text>
          </View>
          <Text style={styles.kpiLabel}>Avg Guard Response</Text>
          <Text style={styles.kpiTrend}>⚡ Rapid Dispatch</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <CheckCircle size={18} color="#a855f7" />
            <Text style={styles.kpiValue}>{resolvedCount}/{totalIncidents}</Text>
          </View>
          <Text style={styles.kpiLabel}>Resolved Issues</Text>
          <Text style={styles.kpiTrend}>{Math.round((resolvedCount / (totalIncidents || 1)) * 100)}% Rate</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Users size={18} color="#f59e0b" />
            <Text style={styles.kpiValue}>{community.activeGuardsOnDuty}</Text>
          </View>
          <Text style={styles.kpiLabel}>Guards on Duty</Text>
          <Text style={styles.kpiTrend}>4 Patrol Units</Text>
        </View>
      </View>

      {/* Incident Heatmap Breakdown by Estate Zone */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Incident Distribution by Zone</Text>

        {Object.keys(zoneCounts).length === 0 ? (
          <Text style={styles.emptyZoneText}>No incidents recorded across estate zones.</Text>
        ) : (
          Object.entries(zoneCounts).map(([zoneName, count]) => {
            const pct = Math.round((count / (totalIncidents || 1)) * 100);
            return (
              <View key={zoneName} style={styles.barItem}>
                <View style={styles.barLabelRow}>
                  <Text style={styles.barLabel}>{zoneName}</Text>
                  <Text style={styles.barVal}>
                    {count} {count === 1 ? 'Incident' : 'Incidents'} ({pct}%)
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(pct, 8)}%`,
                        backgroundColor: pct > 50 ? '#ef4444' : pct > 25 ? '#f97316' : '#38bdf8',
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Community B2B Subscription Tier Controls */}
      <View style={styles.subscriptionCard}>
        <View style={styles.subHeaderRow}>
          <Award size={22} color="#facc15" />
          <View style={{ flex: 1 }}>
            <Text style={styles.subTitle}>Estate Subscription Tier: ENTERPRISE PRO</Text>
            <Text style={styles.subDesc}>342 Resident Licenses • 24/7 Dispatch Integration</Text>
          </View>
        </View>

        <View style={styles.subFeatureList}>
          <Text style={styles.featureItem}>✓ Unlimited GPS Panic SOS Alerts</Text>
          <Text style={styles.featureItem}>✓ Digital Guard Tour & NFC Checkpoint Scanner</Text>
          <Text style={styles.featureItem}>✓ Automated CCTV & Intrusion Sensor Webhooks</Text>
        </View>

        <TouchableOpacity
          style={styles.managePlanBtn}
          onPress={() => Alert.alert('Billing & Tier Settings', 'Oakridge Estates plan active. Next renewal: Sept 2026.')}
        >
          <DollarSign size={16} color="#ffffff" />
          <Text style={styles.managePlanText}>Manage B2B Subscription Tier</Text>
        </TouchableOpacity>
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
  overviewBanner: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  overviewTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '800',
  },
  overviewSub: {
    color: '#64748b',
    fontSize: 12,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  kpiValue: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  kpiLabel: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  kpiTrend: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 4,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 14,
  },
  barItem: {
    marginBottom: 12,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barLabel: {
    color: '#334155',
    fontSize: 12,
  },
  barVal: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
  },
  barTrack: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  subscriptionCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  subHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  subTitle: {
    color: '#1e3a8a',
    fontSize: 13,
    fontWeight: '800',
  },
  subDesc: {
    color: '#2563eb',
    fontSize: 11,
    marginTop: 2,
  },
  subFeatureList: {
    marginBottom: 14,
    gap: 4,
  },
  featureItem: {
    color: '#1e293b',
    fontSize: 12,
  },
  managePlanBtn: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  managePlanText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyZoneText: {
    color: '#64748b',
    fontSize: 12,
    fontStyle: 'italic',
    paddingVertical: 10,
  },
});

