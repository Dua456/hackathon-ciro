import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, RefreshControl } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Truck } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import ResourceStatus from '../../components/ResourceStatus';
import { resourceAPI } from '../../services/api';
import { socketService } from '../../services/websocket';

export default function ResourcesScreen() {
  const [pools, setPools] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchResources = async () => {
    setRefreshing(true);
    try {
      const data = await resourceAPI.getStatus();
      setPools(data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchResources();

    const unsubscribe = socketService.subscribe((event) => {
      if (event === 'CRISIS_UPDATE') fetchResources();
    });

    return () => unsubscribe();
  }, []);

  const getIcon = (key) => {
    switch (key) {
      case 'ambulances': return '🚑';
      case 'rescue_teams': return '🚒';
      case 'water_tankers': return '💧';
      case 'generators': return '⚡';
      default: return '🚓';
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={fetchResources} 
            tintColor={COLORS.primary} 
          />
        }
      >
        <Surface style={styles.infoCard} elevation={1}>
          <Truck size={18} color={COLORS.primary} />
          <Text variant="bodySmall" style={styles.infoText}>
            EOC tactical dispatches are optimized dynamically based on incident severity scores. Dispatchers can manage overrides inside incident inspectors.
          </Text>
        </Surface>

        <View style={styles.grid}>
          {pools ? (
            Object.entries(pools).map(([key, val]) => (
              <ResourceStatus
                key={key}
                name={key}
                available={val.available}
                total={val.total}
                icon={getIcon(key)}
              />
            ))
          ) : (
            <Text style={styles.loading}>LOADING FLEETS INVENTORIES...</Text>
          )}
        </View>
      </ScrollView>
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
  },
  infoCard: {
    backgroundColor: 'rgba(255, 136, 0, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 136, 0, 0.15)',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  infoText: {
    color: COLORS.textMuted,
    flex: 1,
    lineHeight: 16,
  },
  grid: {
    gap: 4,
  },
  loading: {
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 40,
    fontFamily: 'monospace',
    fontSize: 10,
  }
});
