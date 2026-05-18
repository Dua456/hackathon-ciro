import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text, ProgressBar } from 'react-native-paper';
import { COLORS } from '../constants/theme';

export default function ResourceStatus({ name, available, total, icon }) {
  const deployed = total - available;
  const pctDeployed = total > 0 ? deployed / total : 0;

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.icon}>{icon}</Text>
          <Text variant="labelLarge" style={styles.title}>
            {name.replace('_', ' ')}
          </Text>
        </View>
        
        <Text variant="labelSmall" style={styles.badge}>
          POOL: {total}
        </Text>
      </View>

      <View style={styles.stats}>
        <View>
          <Text variant="bodySmall" style={styles.label}>AVAILABLE</Text>
          <Text variant="titleMedium" style={styles.availText}>{available}</Text>
        </View>
        <View>
          <Text variant="bodySmall" style={styles.label}>DEPLOYED</Text>
          <Text variant="titleMedium" style={styles.depText}>{deployed}</Text>
        </View>
      </View>

      <ProgressBar 
        progress={pctDeployed} 
        color={COLORS.primary} 
        style={styles.progressBar} 
      />
    </Surface>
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
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 20,
  },
  title: {
    color: COLORS.text,
    fontWeight: 'bold',
    capitalize: true,
  },
  badge: {
    color: COLORS.textMuted,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
  stats: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 12,
    marginBottom: 10,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  availText: {
    color: COLORS.normal,
    fontWeight: '900',
  },
  depText: {
    color: COLORS.critical,
    fontWeight: '900',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1c1c1e',
  }
});
