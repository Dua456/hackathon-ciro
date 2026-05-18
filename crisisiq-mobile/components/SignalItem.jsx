import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { Globe, Phone, CloudRain, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export default function SignalItem({ signal }) {
  const isSuspicious = signal.credibility_score < 0.50;

  const getSourceIcon = (source) => {
    switch (source) {
      case 'SOCIAL_MEDIA':
        return <Globe size={14} color="#60a5fa" />;
      case 'EMERGENCY_CALL':
        return <Phone size={14} color="#34d399" />;
      case 'WEATHER_SENSOR':
        return <CloudRain size={14} color="#22d3ee" />;
      default:
        return <Globe size={14} color="#94a3b8" />;
    }
  };

  const getTrustColor = (score) => {
    if (score >= 0.80) return COLORS.low;
    if (score >= 0.60) return COLORS.medium;
    return COLORS.critical;
  };

  return (
    <Surface 
      style={[
        styles.card, 
        isSuspicious && styles.suspiciousCard
      ]} 
      elevation={1}
    >
      <View style={styles.header}>
        <View style={styles.sourceContainer}>
          {getSourceIcon(signal.source)}
          <Text variant="labelSmall" style={styles.sourceText}>
            {signal.source}
          </Text>
        </View>
        
        <View style={styles.badgeContainer}>
          <View style={[styles.dot, { backgroundColor: getTrustColor(signal.credibility_score) }]} />
          <Text variant="labelSmall" style={[styles.badgeText, { color: getTrustColor(signal.credibility_score) }]}>
            TRUST: {Math.round(signal.credibility_score * 100)}%
          </Text>
        </View>
      </View>

      <Text variant="bodyMedium" style={styles.content}>
        {signal.content}
      </Text>

      <View style={styles.footer}>
        <Text variant="labelSmall" style={styles.footerText}>
          ZONE: {signal.neighborhood || "KARACHI"}
        </Text>
        <Text variant="labelSmall" style={styles.footerText}>
          {new Date().toLocaleTimeString()}
        </Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
  },
  suspiciousCard: {
    backgroundColor: 'rgba(255, 204, 0, 0.05)',
    borderColor: 'rgba(255, 204, 0, 0.2)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sourceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1c1c1e',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sourceText: {
    color: COLORS.text,
    fontSize: 8,
    fontWeight: 'bold',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontWeight: 'bold',
    fontSize: 9,
    fontFamily: 'monospace',
  },
  content: {
    color: '#e2e8f0',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1c1c1e',
    paddingTop: 8,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
  }
});
