import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Incident, PatrolCheckpoint, LocationData } from '@/types';
import { MapPin, Shield, Radio, Navigation, AlertTriangle, CheckCircle, Crosshair, User } from 'lucide-react-native';
import * as Location from 'expo-location';

interface IncidentMapProps {
  incidents: Incident[];
  checkpoints: PatrolCheckpoint[];
  userLocation?: LocationData;
  onSelectIncident?: (incident: Incident) => void;
  onSelectCheckpoint?: (checkpoint: PatrolCheckpoint) => void;
}

export const IncidentMap: React.FC<IncidentMapProps> = ({
  incidents,
  checkpoints,
  userLocation,
  onSelectIncident,
  onSelectCheckpoint,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'INCIDENTS' | 'PATROLS'>('ALL');
  const [selectedPin, setSelectedPin] = useState<string | null>(null);
  const [liveLocation, setLiveLocation] = useState<LocationData | undefined>(userLocation);

  // Fetch live GPS coordinates on mount
  React.useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const lat = loc.coords.latitude;
          const lng = loc.coords.longitude;
          let addr = `Ghana GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

          try {
            const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
            if (geocode && geocode.length > 0) {
              const item = geocode[0];
              const addressParts = [item.name || item.streetNumber, item.street, item.subregion || item.city, item.country].filter(Boolean);
              if (addressParts.length > 0) addr = addressParts.join(', ');
            }
          } catch {}

          setLiveLocation({
            latitude: lat,
            longitude: lng,
            addressName: addr,
            zone: 'Ghana Estate Zone',
          });
        }
      } catch (e) {
        console.warn('Map live location fetch error:', e);
      }
    })();
  }, []);

  const activeUserLoc = userLocation || liveLocation;

  // Dynamic center based on live user location or real incidents/checkpoints
  const centerLat =
    activeUserLoc?.latitude ||
    (incidents.length > 0 ? incidents[0].location?.latitude : undefined) ||
    (checkpoints.length > 0 ? checkpoints[0].latitude : undefined);

  const centerLng =
    activeUserLoc?.longitude ||
    (incidents.length > 0 ? incidents[0].location?.longitude : undefined) ||
    (checkpoints.length > 0 ? checkpoints[0].longitude : undefined);

  const region = centerLat && centerLng ? {
    latitude: centerLat,
    longitude: centerLng,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  } : undefined;

  const filteredIncidents = incidents.filter(
    (i) => selectedFilter === 'ALL' || selectedFilter === 'INCIDENTS'
  );
  const filteredCheckpoints = checkpoints.filter(
    (c) => selectedFilter === 'ALL' || selectedFilter === 'PATROLS'
  );

  return (
    <View style={styles.container}>
      {/* Map Header Controls */}
      <View style={styles.mapHeader}>
        <View style={styles.titleContainer}>
          <Radio size={18} color="#16a34a" />
          <Text style={styles.mapTitle}>Live Estate Security Radar</Text>
        </View>

        {/* Filter Pills */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'ALL' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('ALL')}
          >
            <Text style={[styles.filterChipText, selectedFilter === 'ALL' && styles.filterChipTextActive]}>
              All ({incidents.length + checkpoints.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'INCIDENTS' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('INCIDENTS')}
          >
            <Text style={[styles.filterChipText, selectedFilter === 'INCIDENTS' && styles.filterChipTextActive]}>
              Incidents ({incidents.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'PATROLS' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('PATROLS')}
          >
            <Text style={[styles.filterChipText, selectedFilter === 'PATROLS' && styles.filterChipTextActive]}>
              Checkpoints ({checkpoints.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Map Container (Native MapView or Interactive Web Canvas) */}
      <View style={styles.mapCanvas}>
        {Platform.OS === 'web' ? (
          // Web Interactive Radar Map Canvas
          <View style={styles.webMapContainer}>
            <View style={styles.webMapHeaderRow}>
              <Text style={styles.webMapNotice}>
                🌐 Interactive Estate Grid • Center: {centerLat ? centerLat.toFixed(4) : 'Live GPS'}, {centerLng ? centerLng.toFixed(4) : 'Live GPS'}
              </Text>
            </View>

            <ScrollView contentContainerStyle={styles.webMarkerList}>
              {/* Live User Location Pin */}
              {activeUserLoc && (
                <View style={styles.webMarkerCard}>
                  <View style={[styles.markerIconCircle, { backgroundColor: '#2563eb' }]}>
                    <User size={14} color="#ffffff" />
                  </View>
                  <View style={styles.markerTextCol}>
                    <Text style={styles.markerTitle}>Your Live Ghana GPS Location</Text>
                    <Text style={styles.markerSub}>
                      {activeUserLoc.addressName || `${activeUserLoc.latitude.toFixed(4)}, ${activeUserLoc.longitude.toFixed(4)}`}
                    </Text>
                  </View>
                </View>
              )}

              {/* Incidents Markers */}
              {filteredIncidents.map((inc) => (
                <TouchableOpacity
                  key={inc.id}
                  style={[
                    styles.webMarkerCard,
                    selectedPin === inc.id && styles.webMarkerCardSelected,
                  ]}
                  onPress={() => {
                    setSelectedPin(inc.id);
                    if (onSelectIncident) onSelectIncident(inc);
                  }}
                >
                  <View
                    style={[
                      styles.markerIconCircle,
                      { backgroundColor: inc.urgency === 'CRITICAL_SOS' ? '#ef4444' : '#ea580c' },
                    ]}
                  >
                    <AlertTriangle size={14} color="#ffffff" />
                  </View>
                  <View style={styles.markerTextCol}>
                    <Text style={styles.markerTitle} numberOfLines={1}>
                      {inc.title}
                    </Text>
                    <Text style={styles.markerSub}>
                      {inc.category} • {inc.location.addressName || 'Estate Zone'}
                    </Text>
                  </View>
                  <Text style={styles.markerBadge}>{inc.urgency}</Text>
                </TouchableOpacity>
              ))}

              {/* Checkpoints Markers */}
              {filteredCheckpoints.map((cp) => (
                <TouchableOpacity
                  key={cp.id}
                  style={[
                    styles.webMarkerCard,
                    selectedPin === cp.id && styles.webMarkerCardSelected,
                  ]}
                  onPress={() => {
                    setSelectedPin(cp.id);
                    if (onSelectCheckpoint) onSelectCheckpoint(cp);
                  }}
                >
                  <View
                    style={[
                      styles.markerIconCircle,
                      { backgroundColor: cp.status === 'VERIFIED' ? '#16a34a' : '#d97706' },
                    ]}
                  >
                    <CheckCircle size={14} color="#ffffff" />
                  </View>
                  <View style={styles.markerTextCol}>
                    <Text style={styles.markerTitle} numberOfLines={1}>
                      {cp.name} ({cp.code})
                    </Text>
                    <Text style={styles.markerSub}>
                      {cp.zone} • Guard: {cp.lastCheckedGuard || 'Pending'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.markerBadge,
                      { color: cp.status === 'VERIFIED' ? '#16a34a' : '#d97706' },
                    ]}
                  >
                    {cp.status}
                  </Text>
                </TouchableOpacity>
              ))}

              {filteredIncidents.length === 0 && filteredCheckpoints.length === 0 && (
                <Text style={styles.emptyMapText}>No markers available for this filter selection.</Text>
              )}
            </ScrollView>
          </View>
        ) : (
          // Native Maps View (Apple Maps on iOS / Default Maps on Android)
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={region}
            region={region}
            showsUserLocation
            showsCompass
            showsBuildings
          >
            {/* Checkpoint Markers */}
            {filteredCheckpoints.map((cp) => (
              <Marker
                key={cp.id}
                coordinate={{ latitude: cp.latitude, longitude: cp.longitude }}
                title={cp.name}
                description={`Status: ${cp.status} • Zone: ${cp.zone}`}
                onPress={() => {
                  setSelectedPin(`Checkpoint: ${cp.code}`);
                  if (onSelectCheckpoint) onSelectCheckpoint(cp);
                }}
              >
                <View
                  style={[
                    styles.checkpointPin,
                    cp.status === 'VERIFIED' ? styles.cpVerified : styles.cpFlagged,
                  ]}
                >
                  <CheckCircle size={12} color="#ffffff" />
                </View>
              </Marker>
            ))}

            {/* Real Incident Markers */}
            {filteredIncidents.map((inc) => (
              <Marker
                key={inc.id}
                coordinate={{
                  latitude: inc.location.latitude ,
                  longitude: inc.location.longitude,
                }}
                title={inc.title}
                description={`${inc.category} (${inc.urgency})`}
                onPress={() => {
                  setSelectedPin(`Incident: ${inc.title}`);
                  if (onSelectIncident) onSelectIncident(inc);
                }}
              >
                <View
                  style={[
                    styles.incidentPin,
                    inc.urgency === 'CRITICAL_SOS' && styles.sosPin,
                  ]}
                >
                  <AlertTriangle size={14} color="#ffffff" />
                </View>
              </Marker>
            ))}
          </MapView>
        )}
      </View>

      {/* Selected Marker Callout Banner */}
      {selectedPin && (
        <View style={styles.pinCallout}>
          <Crosshair size={16} color="#0284c7" />
          <Text style={styles.pinCalloutText} numberOfLines={1}>
            Selected Marker: {selectedPin}
          </Text>
          <TouchableOpacity onPress={() => setSelectedPin(null)}>
            <Text style={styles.closeCallout}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Legend Footer */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#ea580c' }]} />
          <Text style={styles.legendText}>Incidents ({incidents.length})</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
          <Text style={styles.legendText}>Critical SOS</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#16a34a' }]} />
          <Text style={styles.legendText}>Verified Patrol</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
  },
  filterChipText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  mapCanvas: {
    height: 240,
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  webMapContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 10,
  },
  webMapHeaderRow: {
    marginBottom: 8,
  },
  webMapNotice: {
    color: '#0284c7',
    fontSize: 11,
    fontWeight: '700',
  },
  webMarkerList: {
    gap: 8,
  },
  webMarkerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  webMarkerCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  markerIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerTextCol: {
    flex: 1,
  },
  markerTitle: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  markerSub: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 1,
  },
  markerBadge: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '700',
  },
  emptyMapText: {
    color: '#94a3b8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
  },
  checkpointPin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  cpVerified: { backgroundColor: '#16a34a' },
  cpFlagged: { backgroundColor: '#d97706' },
  incidentPin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ea580c',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  sosPin: {
    backgroundColor: '#ef4444',
  },
  pinCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 10,
    gap: 8,
  },
  pinCalloutText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  closeCallout: {
    color: '#64748b',
    fontSize: 14,
    paddingHorizontal: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#64748b',
    fontSize: 11,
  },
});


