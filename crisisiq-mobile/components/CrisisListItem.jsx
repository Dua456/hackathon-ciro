import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { Surface, Text, ProgressBar } from 'react-native-paper';
import { MapPin, Users, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { router } from 'expo-router';

export default function CrisisListItem({ crisis }) {
  const getSeverityColor = (score) => {
    if (score >= 8.0) return COLORS.critical;
    if (score >= 5.0) return COLORS.high;
    return COLORS.medium;
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return { bg: 'rgba(255, 51, 51, 0.1)', txt: COLORS.critical };
      case 'UNVERIFIED':
        return { bg: 'rgba(255, 204, 0, 0.1)', txt: COLORS.medium };
      default:
        return { bg: '#262626', txt: COLORS.textMuted };
    }
  };

  const statusStyle = getStatusStyle(crisis.status);

  return (
    <Pressable onPress={() => router.push(`/crisis/${crisis.id}`)}>
      <Surface style={styles.card} elevation={1}>
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Text style={styles.icon}>
              {crisis.crisis_type === 'FLOOD' ? '🌊' : crisis.crisis_type === 'HEATWAVE' ? '🔥' : '⚠️'}
            </Text>
            <View>
              <Text variant="titleSmall" style={styles.title}>
                {crisis.crisis_type} Detected
              </Text>
              <Text variant="bodySmall" style={styles.location}>
                <MapPin size={10} color={COLORS.textMuted} /> {crisis.location_name}
              </Text>
            </View>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text variant="labelSmall" style={{ color: statusStyle.txt, fontWeight: 'bold' }}>
              {crisis.status}
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressLabels}>
            <Text variant="labelSmall" style={styles.label}>Severity Level</Text>
            <Text variant="labelSmall" style={[styles.score, { color: getSeverityColor(crisis.severity) }]}>
              {crisis.severity.toFixed(1)}/10
            </Text>
          </View>
          <ProgressBar 
            progress={crisis.severity / 10} 
            color={getSeverityColor(crisis.severity)} 
            style={styles.progressBar} 
          />
        </View>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.footerText}>
            <Users size={12} color={COLORS.textMuted} /> {(crisis.affected_population / 1000).toFixed(0)}k affected
          </Text>
          
          <View style={styles.action}>
            <Text variant="labelSmall" style={styles.actionText}>Inspect Track</Text>
            <ChevronRight size={14} color={COLORS.primary} />
          </View>
        </View>
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    color: COLORS.text,
    fontWeight: '900',
  },
  location: {
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  progressContainer: {
    marginTop: 14,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    color: COLORS.textMuted,
  },
  score: {
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1c1c1e',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#1c1c1e',
    paddingTop: 12,
  },
  footerText: {
    color: COLORS.textMuted,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  }
});
