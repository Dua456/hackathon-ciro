import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { CheckCircle2, Cpu } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export default function AgentTrace({ label, agent, reasoning, status }) {
  const isCompleted = status === 'COMPLETED';

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.header}>
        <View style={styles.agentTitle}>
          <Cpu size={14} color={COLORS.accent} />
          <View>
            <Text variant="labelLarge" style={styles.title}>
              {label}
            </Text>
            <Text variant="labelSmall" style={styles.agent}>
              {agent}
            </Text>
          </View>
        </View>

        {isCompleted ? (
          <CheckCircle2 size={16} color={COLORS.low} />
        ) : (
          <View style={styles.spinner} />
        )}
      </View>

      <Text variant="bodySmall" style={styles.reasoning}>
        {reasoning}
      </Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 11,
  },
  agent: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
  },
  spinner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#3a3a3c',
    borderTopColor: COLORS.low,
  },
  reasoning: {
    color: '#cbd5e1',
    lineHeight: 15,
    fontSize: 10,
    fontFamily: 'sans-serif',
  }
});
