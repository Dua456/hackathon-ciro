import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Dimensions, Pressable, Animated } from 'react-native';
import { Text, Surface, Button, IconButton } from 'react-native-paper';
import { Compass, Eye, Activity, MapPin, X } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import { crisisAPI } from '../../services/api';
import { socketService } from '../../services/websocket';
import { router } from 'expo-router';

const SCREEN_WIDTH = Dimensions.get('window').width;

const MOCK_KARACHI_ZONES = [
  { name: "Gulshan-e-Iqbal", x: 260, y: 110, lat: 24.9008, lng: 67.0800 },
  { name: "Lyari Area", x: 80, y: 200, lat: 24.8600, lng: 66.9900 },
  { name: "Saddar District", x: 140, y: 240, lat: 24.8500, lng: 67.0100 },
  { name: "Clifton Coast", x: 180, y: 300, lat: 24.8150, lng: 67.0300 },
  { name: "Korangi Industrial", x: SCREEN_WIDTH - 80, y: 220, lat: 24.8400, lng: 67.1200 }
];

export default function MapScreen() {
  const [crises, setCrises] = useState([]);
  const [selectedCrisis, setSelectedCrisis] = useState(null);
  const [trafficActive, setTrafficActive] = useState(true);
  const [resourcesActive, setResourcesActive] = useState(true);
  
  const slideAnim = useState(new Animated.Value(200))[0];

  const fetchCrises = async () => {
    try {
      const data = await crisisAPI.getActive();
      setCrises(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCrises();
    
    const unsubscribe = socketService.subscribe((event) => {
      if (event === 'CRISIS_UPDATE') fetchCrises();
    });

    return () => unsubscribe();
  }, []);

  const openBottomSheet = (crisis) => {
    setSelectedCrisis(crisis);
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const closeBottomSheet = () => {
    Animated.timing(slideAnim, {
      toValue: 200,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setSelectedCrisis(null));
  };

  // Map latitude/longitude to local screen coordinates
  const getScreenPos = (lat, lng) => {
    const latMin = 24.80;
    const latMax = 24.95;
    const lngMin = 66.95;
    const lngMax = 67.15;

    const x = ((lng - lngMin) / (lngMax - lngMin)) * SCREEN_WIDTH;
    const y = 360 - (((lat - latMin) / (latMax - latMin)) * 300);

    return { x: Math.max(30, Math.min(SCREEN_WIDTH - 30, x)), y: Math.max(30, Math.min(340, y)) };
  };

  return (
    <View style={styles.container}>
      {/* Map Header overlays controls */}
      <View style={styles.floatingControls}>
        <View style={styles.chipsContainer}>
          <Button 
            mode="contained" 
            onPress={() => setTrafficActive(!trafficActive)}
            style={[styles.chip, trafficActive ? styles.chipActive : styles.chipInactive]}
            labelStyle={styles.chipText}
          >
            {trafficActive ? "Traffic On" : "Traffic Off"}
          </Button>
          <Button 
            mode="contained" 
            onPress={() => setResourcesActive(!resourcesActive)}
            style={[styles.chip, resourcesActive ? styles.chipActive : styles.chipInactive]}
            labelStyle={styles.chipText}
          >
            {resourcesActive ? "Fleets On" : "Fleets Off"}
          </Button>
        </View>
      </View>

      {/* Vector interactive Map canvas */}
      <View style={styles.canvasContainer}>
        {/* Draw highways overlays grid */}
        {trafficActive && (
          <View style={styles.highwaysContainer}>
            <View style={[styles.highway, { top: 120, height: 2, width: SCREEN_WIDTH, backgroundColor: COLORS.critical, opacity: 0.3 }]} />
            <View style={[styles.highway, { left: 160, width: 2, height: 400, backgroundColor: COLORS.low, opacity: 0.3 }]} />
            <View style={[styles.highway, { top: 220, height: 2, width: SCREEN_WIDTH, backgroundColor: COLORS.medium, opacity: 0.3 }]} />
          </View>
        )}

        {/* Civic dispatch Hub */}
        {resourcesActive && (
          <View style={[styles.hubAnchor, { left: SCREEN_WIDTH / 2 - 20, top: 180 }]}>
            <IconButton icon="shield" iconColor={COLORS.low} size={16} style={styles.hubBtn} />
            <Text variant="bodySmall" style={styles.hubLabel}>CIVIC_HUB</Text>
          </View>
        )}

        {/* Karachi Landmarks */}
        {MOCK_KARACHI_ZONES.map((zone) => (
          <View key={zone.name} style={[styles.zoneAnchor, { left: zone.x, top: zone.y }]}>
            <View style={styles.zoneDot} />
            <Text variant="bodySmall" style={styles.zoneLabel}>{zone.name}</Text>
          </View>
        ))}

        {/* Dynamic active crisis markers plotted */}
        {crises.map((crisis) => {
          if (crisis.status === 'RETRACTED' || crisis.status === 'RESOLVED') return null;
          const pos = getScreenPos(crisis.lat, crisis.lng);
          const isSelected = selectedCrisis && selectedCrisis.id === crisis.id;
          
          return (
            <Pressable 
              key={crisis.id} 
              onPress={() => openBottomSheet(crisis)}
              style={[
                styles.markerAnchor, 
                { left: pos.x - 20, top: pos.y - 20 }
              ]}
            >
              {/* Outer pulsing ring */}
              <View style={[
                styles.pulseRing, 
                { 
                  borderColor: crisis.crisis_type === 'FLOOD' ? COLORS.primary : COLORS.accent,
                  transform: [{ scale: isSelected ? 1.3 : 1 }]
                }
              ]} />
              
              <View style={[
                styles.markerNode, 
                { 
                  backgroundColor: crisis.severity >= 8.0 ? COLORS.critical : COLORS.high 
                }
              ]}>
                <Text style={styles.markerIcon}>
                  {crisis.crisis_type === 'FLOOD' ? '🌊' : '🔥'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Slide up Bottom Sheet overlay details */}
      {selectedCrisis && (
        <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: slideAnim }] }]}>
          <Surface style={styles.sheetContent} elevation={4}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitleContainer}>
                <Text style={styles.sheetIcon}>
                  {selectedCrisis.crisis_type === 'FLOOD' ? '🌊' : '🔥'}
                </Text>
                <View>
                  <Text variant="titleMedium" style={styles.sheetTitle}>
                    {selectedCrisis.crisis_type} Incident Active
                  </Text>
                  <Text variant="bodySmall" style={styles.sheetSub}>
                    Zone: {selectedCrisis.location_name} // Severity: {selectedCrisis.severity.toFixed(1)}/10
                  </Text>
                </View>
              </View>
              
              <IconButton icon={() => <X size={16} color={COLORS.textMuted} />} onPress={closeBottomSheet} style={styles.closeBtn} />
            </View>

            <View style={styles.sheetFooter}>
              <Button
                mode="contained"
                onPress={() => {
                  closeBottomSheet();
                  router.push(`/crisis/${selectedCrisis.id}`);
                }}
                style={styles.sheetBtn}
                labelStyle={styles.sheetBtnLabel}
              >
                Inspect Incident Track
              </Button>
            </View>
          </Surface>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  floatingControls: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderRadius: 8,
    height: 34,
  },
  chipActive: {
    backgroundColor: 'rgba(255, 51, 51, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  chipInactive: {
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: 'relative',
    overflow: 'hidden',
  },
  highwaysContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  highway: {
    position: 'absolute',
  },
  hubAnchor: {
    position: 'absolute',
    alignItems: 'center',
  },
  hubBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.normal,
    margin: 0,
  },
  hubLabel: {
    color: COLORS.normal,
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    marginTop: 2,
    backgroundColor: COLORS.background,
    paddingHorizontal: 3,
    borderRadius: 2,
  },
  zoneAnchor: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    opacity: 0.35,
  },
  zoneDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textMuted,
  },
  zoneLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
  },
  markerAnchor: {
    position: 'absolute',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    opacity: 0.5,
  },
  markerNode: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.background,
    shadowColor: '#000',
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 5,
  },
  markerIcon: {
    fontSize: 12,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  sheetContent: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetIcon: {
    fontSize: 24,
  },
  sheetTitle: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  sheetSub: {
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    margin: 0,
  },
  sheetFooter: {
    marginTop: 16,
  },
  sheetBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  sheetBtnLabel: {
    fontWeight: 'black',
    color: '#0a0a0a',
    fontSize: 12,
  }
});
