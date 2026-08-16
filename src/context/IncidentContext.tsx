import React, { createContext, useContext, useState, useEffect } from 'react';
import { Incident, PanicAlert, PatrolCheckpoint, Announcement, Community, IncidentStatus, UrgencyLevel, IncidentCategory } from '@/types';
import { 
  createIncidentInFirestore, 
  subscribeToIncidents, 
  updateIncidentStatusInFirestore,
  triggerPanicAlertInFirestore,
  subscribeToPanicAlerts,
  resolvePanicAlertInFirestore,
  verifyCheckpointInFirestore,
  subscribeToCheckpoints
} from '@/services/incidentService';
import { useAuth } from '@/context/AuthContext';

interface IncidentContextType {
  incidents: Incident[];
  checkpoints: PatrolCheckpoint[];
  announcements: Announcement[];
  community: Community;
  activePanicAlerts: PanicAlert[];
  createIncident: (incidentData: {
    title: string;
    category: IncidentCategory;
    urgency: UrgencyLevel;
    description: string;
    locationName: string;
    zone: string;
    latitude?: number;
    longitude?: number;
    photoUri?: string;
    audioUri?: string;
    userName: string;
    userPhone: string;
    userUnit: string;
    userId: string;
  }) => Promise<Incident>;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus, note: string, updatedBy: string) => Promise<void>;
  triggerPanicAlert: (userName: string, unitNumber: string, phone: string, latitude?: number, longitude?: number) => Promise<void>;
  resolvePanicAlert: (alertId: string) => Promise<void>;
  verifyCheckpoint: (checkpointId: string, guardName: string, status?: 'VERIFIED' | 'FLAGGED') => Promise<void>;
}

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [checkpoints, setCheckpoints] = useState<PatrolCheckpoint[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activePanicAlerts, setActivePanicAlerts] = useState<PanicAlert[]>([]);

  // Dynamically calculate community security metrics from real live Firestore & current user profile
  const resolvedCount = incidents.filter((i) => i.status === 'RESOLVED').length;
  const totalIncidents = incidents.length;
  const safetyScore = totalIncidents === 0 ? 100 : Math.round((resolvedCount / totalIncidents) * 100);
  const activeGuardsCount = new Set(checkpoints.map((c) => c.lastCheckedGuard).filter(Boolean)).size;

  const community: Community = {
    id: user?.residence?.communityId || 'comm-user',
    name: user?.residence?.communityName || 'Community Security Hub',
    code: user?.residence?.communityId ? user.residence.communityId.toUpperCase() : 'CSN-HUB',
    totalResidents: incidents.length,
    activeGuardsOnDuty: activeGuardsCount,
    safetyScore,
  };

  // Subscribe to real-time Firestore listeners for incidents, panic alerts, and checkpoints
  useEffect(() => {
    const unsubIncidents = subscribeToIncidents((realtimeIncidents) => {
      setIncidents(realtimeIncidents);
    });

    const unsubPanic = subscribeToPanicAlerts((realtimePanics) => {
      setActivePanicAlerts(realtimePanics);
    });

    const unsubCheckpoints = subscribeToCheckpoints((realtimeCheckpoints) => {
      setCheckpoints(realtimeCheckpoints);
    });

    return () => {
      unsubIncidents();
      unsubPanic();
      unsubCheckpoints();
    };
  }, []);

  const createIncident = async (data: {
    title: string;
    category: IncidentCategory;
    urgency: UrgencyLevel;
    description: string;
    locationName: string;
    zone: string;
    latitude?: number;
    longitude?: number;
    photoUri?: string;
    audioUri?: string;
    userName: string;
    userPhone: string;
    userUnit: string;
    userId: string;
  }): Promise<Incident> => {
    if (data.latitude === undefined || data.longitude === undefined || data.latitude === null || data.longitude === null) {
      throw new Error('Valid real-time GPS coordinates (latitude and longitude) are required.');
    }

    const created = await createIncidentInFirestore({
      title: data.title,
      category: data.category,
      urgency: data.urgency,
      description: data.description,
      locationName: data.locationName,
      zone: data.zone,
      latitude: data.latitude,
      longitude: data.longitude,
      photoUri: data.photoUri,
      userName: data.userName,
      userPhone: data.userPhone,
      userUnit: data.userUnit,
      userId: data.userId,
    });

    return created;
  };

  const updateIncidentStatus = async (
    incidentId: string,
    status: IncidentStatus,
    note: string,
    updatedBy: string
  ) => {
    const targetIncident = incidents.find(i => i.id === incidentId);
    if (targetIncident) {
      await updateIncidentStatusInFirestore(incidentId, targetIncident, status, note, updatedBy);
    }
  };

  const triggerPanicAlert = async (
    userName: string,
    unitNumber: string,
    phone: string,
    latitude?: number,
    longitude?: number
  ) => {
    await triggerPanicAlertInFirestore(userName, unitNumber, phone, latitude, longitude);
  };

  const resolvePanicAlert = async (alertId: string) => {
    await resolvePanicAlertInFirestore(alertId);
  };

  const verifyCheckpoint = async (
    checkpointId: string,
    guardName: string,
    status: 'VERIFIED' | 'FLAGGED' = 'VERIFIED'
  ) => {
    await verifyCheckpointInFirestore(checkpointId, guardName, status);
  };

  return (
    <IncidentContext.Provider
      value={{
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
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return context;
};
