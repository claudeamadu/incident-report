import React, { useState } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { Header } from '@/components/Header';
import { ResidentHomeScreen } from '@/screens/ResidentHomeScreen';
import { SecurityPatrolScreen } from '@/screens/SecurityPatrolScreen';
import { AnalyticsDashboardScreen } from '@/screens/AnalyticsDashboardScreen';
import { ReportIncidentScreen } from '@/screens/ReportIncidentScreen';
import { IncidentDetailScreen } from '@/screens/IncidentDetailScreen';
import { Incident } from '@/types';
import LoginScreen from './(auth)/login';

export default function MainAppShell() {
  const { user, isAuthenticated } = useAuth();

  const {
    incidents,
    checkpoints,
    announcements,
    community,
    activePanicAlerts,
    createIncident,
    updateIncidentStatus,
    triggerPanicAlert,
    resolvePanicAlert,
    verifyCheckpoint,
  } = useIncidents();

  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // If user is not logged in, show LoginScreen directly
  if (!isAuthenticated || !user) {
    return <LoginScreen />;
  }

  const role = user.role;

  const handleTriggerSOS = () => {
    triggerPanicAlert(
      user.name,
      user.residence?.unitNumber || 'Unit 101',
      user.phone
    );
  };

  const handleCancelSOS = () => {
    if (activePanicAlerts.length > 0) {
      resolvePanicAlert(activePanicAlerts[0].id);
    }
  };

  const handleCreateIncident = async (data: any) => {
    const userUnitStr = user.residence 
      ? `${user.residence.streetAddress || ''} ${user.residence.unitNumber || ''}`.trim() 
      : 'Residence Unit';

    await createIncident({
      title: data.title,
      category: data.category,
      urgency: data.urgency,
      description: data.description,
      locationName: data.location.addressName,
      zone: data.location.zone || 'Zone B',
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      photoUri: data.photoUri,
      userName: user.name || 'Resident',
      userPhone: user.phone || '',
      userUnit: userUnitStr || 'Residence Unit',
      userId: user.id,
    });
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <Header currentRole={role} />


      <View style={styles.content}>
        {role === 'resident' && (
          <ResidentHomeScreen
            incidents={incidents}
            checkpoints={checkpoints}
            announcements={announcements}
            activePanic={activePanicAlerts.length > 0}
            onTriggerSOS={handleTriggerSOS}
            onCancelSOS={handleCancelSOS}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
          />
        )}

        {role === 'security' && (
          <SecurityPatrolScreen
            incidents={incidents}
            checkpoints={checkpoints}
            panicAlerts={activePanicAlerts}
            onUpdateStatus={(id, status) => updateIncidentStatus(id, status, `Status changed to ${status}`, user.name)}
            onVerifyCheckpoint={(id) => verifyCheckpoint(id, user.name)}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
            onResolvePanic={handleCancelSOS}
          />
        )}

        {role === 'admin' && (
          <AnalyticsDashboardScreen
            community={community}
            incidents={incidents}
          />
        )}
      </View>

      {/* Modal for Report Incident */}
      <Modal visible={isReportModalOpen} animationType="slide">
        <ReportIncidentScreen
          onClose={() => setIsReportModalOpen(false)}
          onSubmitIncident={handleCreateIncident}
        />
      </Modal>

      {/* Modal for Incident Detail */}
      <Modal visible={!!selectedIncident} animationType="slide">
        {selectedIncident && (
          <IncidentDetailScreen
            incident={selectedIncident}
            userRole={role}
            onClose={() => setSelectedIncident(null)}
            onUpdateStatus={(id, status) => {
              updateIncidentStatus(id, status, `Status updated to ${status}`, user.name);
              setSelectedIncident(null);
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
  },
});

