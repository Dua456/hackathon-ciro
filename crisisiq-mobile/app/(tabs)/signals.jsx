import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, RefreshControl } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { COLORS } from '../../constants/theme';
import SignalItem from '../../components/SignalItem';
import { socketService } from '../../services/websocket';

const MOCK_SIGNALS = [
  { id: "sig_1", source: "SOCIAL_MEDIA", credibility_score: 0.92, content: "⚠️ HIGH WATER LEVELS: Lyari river overflowing blocks close to bridge. Drive safe!", neighborhood: "Lyari Area" },
  { id: "sig_2", source: "WEATHER_SENSOR", credibility_score: 0.98, content: "📊 RAINFALL UPDATE: University Road gauge records 42mm in past 30 mins. Thunderstorms continue.", neighborhood: "Gulshan-e-Iqbal" },
  { id: "sig_3", source: "SOCIAL_MEDIA", credibility_score: 0.38, content: "🔥 BREAKING: Huge structural failure near Saddar intersection. Total grid collapse! (Unconfirmed rumors)", neighborhood: "Saddar District" },
  { id: "sig_4", source: "EMERGENCY_CALL", credibility_score: 0.85, content: "🚨 Ambulance requested near Clifton beach. Debris blocking lanes after high tide.", neighborhood: "Clifton Coast" },
  { id: "sig_5", source: "SOCIAL_MEDIA", credibility_score: 0.42, content: "⚠️ Reports of local power transformer exploding in Lyari block 4. Lights are out.", neighborhood: "Lyari Area" }
];

export default function SignalsScreen() {
  const [signals, setSignals] = useState(MOCK_SIGNALS);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  useEffect(() => {
    const unsubscribe = socketService.subscribe((event, payload) => {
      if (event === 'SIGNAL_UPDATE' && payload.signal) {
        setSignals(prev => [payload.signal, ...prev]);
      }
    });

    return () => unsubscribe();
  }, []);

  const filteredSignals = signals.filter(sig => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'SOCIAL' && sig.source === 'SOCIAL_MEDIA') return true;
    if (activeFilter === 'WEATHER' && sig.source === 'WEATHER_SENSOR') return true;
    if (activeFilter === 'CALLS' && sig.source === 'EMERGENCY_CALL') return true;
    return false;
  });

  return (
    <View style={styles.container}>
      {/* Filtering Horizontal scrollbar chips */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
          {['ALL', 'SOCIAL', 'WEATHER', 'CALLS'].map((f) => {
            const isSelected = activeFilter === f;
            return (
              <Button
                key={f}
                mode="contained"
                onPress={() => setActiveFilter(f)}
                style={[styles.chip, isSelected ? styles.chipActive : styles.chipInactive]}
                labelStyle={[styles.chipLabel, isSelected && styles.chipLabelActive]}
              >
                {f}
              </Button>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {filteredSignals.map((sig) => (
          <SignalItem key={sig.id} signal={sig} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterBar: {
    backgroundColor: '#0c0c0e',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    borderRadius: 6,
    height: 32,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.primary,
  },
  chipInactive: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.textMuted,
  },
  chipLabelActive: {
    color: '#0a0a0a',
  },
  scrollContent: {
    padding: 16,
  }
});
