import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { Text, FAB, Surface } from 'react-native-paper';
import { ShieldAlert, Truck, Radio, Play } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import CrisisBanner from '../../components/CrisisBanner';
import CrisisListItem from '../../components/CrisisListItem';
import { crisisAPI } from '../../services/api';
import { socketService } from '../../services/websocket';
import { triggerLocalPush } from '../../services/notifications';
import { router } from 'expo-router';

export default function HomeScreen() {
  const [crises, setCrises] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeBannerMsg, setActiveBannerMsg] = useState(null);

  const fetchCrisesData = async () => {
    setRefreshing(true);
    try {
      const data = await crisisAPI.getActive();
      setCrises(data);
      
      const critical = data.find(c => c.severity >= 8.0 && c.status !== 'RETRACTED' && c.status !== 'RESOLVED');
      if (critical) {
        setActiveBannerMsg(`Critical ${critical.crisis_type} at ${critical.location_name}`);
      } else {
        setActiveBannerMsg(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCrisesData();

    // Bind real-time WebSocket EOC updates
    const unsubscribe = socketService.subscribe((event, payload) => {
      if (event === 'CRISIS_UPDATE' || event === 'SIGNAL_UPDATE') {
        fetchCrisesData();
        if (event === 'CRISIS_UPDATE' && payload.crisis) {
          triggerLocalPush(
            `${payload.crisis.crisis_type} Incident Alert`, 
            `${payload.crisis.location_name} area reported with priority severity ${payload.crisis.severity}.`
          );
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const activeIncidents = crises.filter(c => c.status !== 'RETRACTED' && c.status !== 'RESOLVED');
  
  // Calculate resources count deployed
  const totalDeployed = activeIncidents.reduce((sum, c) => {
    return sum + Object.values(c.resources_allocated || {}).reduce((a, b) => a + b, 0);
  }, 0);

  return (
    <View style={styles.container}>
      {/* Critical Alarm banner pulsing */}
      <CrisisBanner 
        message={activeBannerMsg} 
        isVisible={!!activeBannerMsg} 
        onPress={() => router.push('/(tabs)/map')} 
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={fetchCrisesData} 
            tintColor={COLORS.primary} 
          />
        }
      >
        {/* Statistics Widgets */}
        <View style={styles.statsGrid}>
          <Surface style={styles.statCard} elevation={1}>
            <ShieldAlert size={20} color={COLORS.critical} />
            <Text variant="titleLarge" style={styles.statVal}>{activeIncidents.length}</Text>
            <Text variant="labelSmall" style={styles.statLabel}>ACTIVE CRISES</Text>
          </Surface>

          <Surface style={styles.statCard} elevation={1}>
            <Truck size={20} color={COLORS.low} />
            <Text variant="titleLarge" style={styles.statVal}>{totalDeployed}</Text>
            <Text variant="labelSmall" style={styles.statLabel}>UNITS ACTIVE</Text>
          </Surface>

          <Surface style={styles.statCard} elevation={1}>
            <Radio size={20} color="#60a5fa" />
            <Text variant="titleLarge" style={styles.statVal}>{activeIncidents.length * 4}</Text>
            <Text variant="labelSmall" style={styles.statLabel}>ALERTS BROADCAST</Text>
          </Surface>
        </View>

        {/* Section Active Crises */}
        <View style={styles.sectionHeader}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            TACTICAL INCIDENTS STREAM
          </Text>
          <View style={styles.liveDot} />
        </View>

        {activeIncidents.length === 0 ? (
          <Surface style={styles.emptyContainer}>
            <Text variant="bodyMedium" style={styles.emptyText}>
              NO ACTIVE INCIDENTS REPORTED
            </Text>
            <Text variant="bodySmall" style={styles.emptySubtext}>
              Pull to refresh or launch a simulation below.
            </Text>
          </Surface>
        ) : (
          activeIncidents.map((c) => (
            <CrisisListItem key={c.id} crisis={c} />
          ))
        )}
      </ScrollView>

      {/* Floating simulator action button */}
      <FAB
        icon={() => <Play size={20} color="#0a0a0a" />}
        label="Run Demo"
        style={styles.fab}
        onPress={() => router.push('/simulation')}
        color="#0a0a0a"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  statVal: {
    color: COLORS.text,
    fontWeight: '900',
    fontSize: 20,
    fontFamily: 'monospace',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: 'bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    marginTop: 6,
  },
  sectionTitle: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.normal,
  },
  emptyContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontWeight: 'bold',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  emptySubtext: {
    color: '#3a3a3c',
    fontSize: 10,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.accent,
    borderRadius: 28,
  }
});
