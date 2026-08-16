import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  getDocs,
  setDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { Incident, IncidentStatus, PanicAlert, PatrolCheckpoint, Announcement, Community, UrgencyLevel, IncidentCategory } from '../types';

import { Platform } from 'react-native';

/**
 * Convert local file/content/ph URI to Blob for React Native Firebase Storage upload
 */
const getBlobFromUri = async (uri: string): Promise<Blob> => {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    return await response.blob();
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = function () {
      resolve(xhr.response as Blob);
    };
    xhr.onerror = function (e) {
      reject(new TypeError('Network request failed for local URI blob conversion'));
    };
    xhr.responseType = 'blob';
    xhr.open('GET', uri, true);
    xhr.send(null);
  });
};

/**
 * Upload Media (Photo/Audio) to Firebase Storage and return download URL
 */
export const uploadMediaToStorage = async (uri: string, path: string): Promise<string> => {
  let blob: Blob | null = null;
  try {
    blob = await getBlobFromUri(uri);
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    console.log('Firebase Storage upload successful:', downloadURL);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading media to Firebase Storage:', error);
    return uri;
  } finally {
    if (blob && typeof (blob as any).close === 'function') {
      (blob as any).close();
    }
  }
};

/**
 * Create a new Incident report in Firestore
 */
export const createIncidentInFirestore = async (incidentData: {
  title: string;
  category: IncidentCategory;
  urgency: UrgencyLevel;
  description: string;
  locationName: string;
  zone: string;
  latitude: number;
  longitude: number;
  photoUri?: string;
  userName: string;
  userPhone: string;
  userUnit: string;
  userId: string;
}): Promise<Incident> => {
  let photoUrl = incidentData.photoUri;

  if (incidentData.photoUri && !incidentData.photoUri.startsWith('http://') && !incidentData.photoUri.startsWith('https://')) {
    const storagePath = `incidents/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
    photoUrl = await uploadMediaToStorage(incidentData.photoUri, storagePath);
  }

  const incidentDocRef = doc(collection(db, 'incidents'));
  const newIncident: Incident = {
    id: incidentDocRef.id,
    title: incidentData.title,
    category: incidentData.category,
    urgency: incidentData.urgency,
    status: 'REPORTED',
    description: incidentData.description,
    location: {
      latitude: incidentData.latitude,
      longitude: incidentData.longitude,
      addressName: incidentData.locationName,
      zone: incidentData.zone,
    },
    reportedBy: {
      id: incidentData.userId,
      name: incidentData.userName,
      phone: incidentData.userPhone,
      unitNumber: incidentData.userUnit,
    },
    photoUri: photoUrl,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timeline: [
      {
        status: 'REPORTED',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: 'Incident report submitted via app',
        updatedBy: incidentData.userName,
      },
    ],
  };

  await setDoc(incidentDocRef, newIncident);
  return newIncident;
};

/**
 * Subscribe to real-time Incidents updates from Firestore
 */
export const subscribeToIncidents = (onUpdate: (incidents: Incident[]) => void) => {
  const incidentsQuery = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));
  return onSnapshot(incidentsQuery, (snapshot) => {
    const incidentsList: Incident[] = [];
    snapshot.forEach((docSnap) => {
      incidentsList.push({ id: docSnap.id, ...docSnap.data() } as Incident);
    });
    onUpdate(incidentsList);
  }, (error) => {
    console.warn('Firestore incident listener notice:', error);
  });
};

/**
 * Update Incident Status and add timeline entry in Firestore
 */
export const updateIncidentStatusInFirestore = async (
  incidentId: string,
  currentIncident: Incident,
  status: IncidentStatus,
  note: string,
  updatedBy: string
): Promise<void> => {
  const incidentDocRef = doc(db, 'incidents', incidentId);
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const updatedTimeline = [
    ...(currentIncident.timeline || []),
    {
      status,
      timestamp: nowTime,
      note,
      updatedBy,
    },
  ];

  await updateDoc(incidentDocRef, {
    status,
    updatedAt: nowTime,
    timeline: updatedTimeline,
  });
};

/**
 * Trigger real-time SOS Panic Alert in Firestore
 */
export const triggerPanicAlertInFirestore = async (
  userName: string,
  unitNumber: string,
  phone: string,
  latitude: number = 5.6037,
  longitude: number = -0.1870
): Promise<PanicAlert> => {
  const panicRef = doc(collection(db, 'panicAlerts'));
  const panicAlert: PanicAlert = {
    id: panicRef.id,
    residentName: userName,
    unitNumber,
    phone,
    location: {
      latitude,
      longitude,
      addressName: `${unitNumber} Emergency Signal`,
      zone: 'Zone B',
    },
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isActive: true,
  };

  await setDoc(panicRef, panicAlert);
  return panicAlert;
};

/**
 * Subscribe to active Panic SOS Alerts in Firestore
 */
export const subscribeToPanicAlerts = (onUpdate: (alerts: PanicAlert[]) => void) => {
  const panicQuery = query(collection(db, 'panicAlerts'));
  return onSnapshot(panicQuery, (snapshot) => {
    const alerts: PanicAlert[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as Omit<PanicAlert, 'id'>;
      if (data.isActive) {
        alerts.push({ id: docSnap.id, ...data });
      }
    });

    onUpdate(alerts);
  }, (error) => {
    console.warn('Firestore panic alert listener notice:', error);
  });
};

/**
 * Resolve/Clear Panic Alert in Firestore
 */
export const resolvePanicAlertInFirestore = async (alertId: string): Promise<void> => {
  const alertRef = doc(db, 'panicAlerts', alertId);
  await updateDoc(alertRef, {
    isActive: false,
  });
};

/**
 * Verify Security Patrol Checkpoint in Firestore
 */
export const verifyCheckpointInFirestore = async (
  checkpointId: string,
  guardName: string,
  status: 'VERIFIED' | 'FLAGGED' = 'VERIFIED'
): Promise<void> => {
  const checkpointRef = doc(db, 'checkpoints', checkpointId);
  await updateDoc(checkpointRef, {
    status,
    lastCheckedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    lastCheckedGuard: guardName,
  });
};

/**
 * Subscribe to Patrol Checkpoints in Firestore
 */
export const subscribeToCheckpoints = (onUpdate: (checkpoints: PatrolCheckpoint[]) => void) => {
  const cpQuery = collection(db, 'checkpoints');
  return onSnapshot(cpQuery, (snapshot) => {
    const checkpoints: PatrolCheckpoint[] = [];
    snapshot.forEach((docSnap) => {
      checkpoints.push({ id: docSnap.id, ...docSnap.data() } as PatrolCheckpoint);
    });
    onUpdate(checkpoints);
  }, (error) => {
    console.warn('Firestore checkpoint listener notice:', error);
  });
};
