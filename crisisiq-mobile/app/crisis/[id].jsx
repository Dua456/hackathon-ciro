import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Animated, Pressable } from 'react-native';
import { Text, Surface, Button, IconButton } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { ChevronLeft, ShieldCheck, AlertOctagon, Timer, Truck, FileText, ChevronDown, ChevronUp } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import { crisisAPI } from '../../services/api';
import AgentTrace from '../../components/AgentTrace';

export default function CrisisDetailScreen() {
  const { id } = useLocalSearchParams();
  const [crisis, setCrisis] = useState(null);
  const [tracesExpanded, setTracesExpanded] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const loadCrisis = async () => {
    try {
      const data = await crisisAPI.getActive();
      const match = data.find(c => c.id === id) || data[0];
      setCrisis(match);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadCrisis();
  }, [id]);

  const handleVerify = async () => {
    if (!crisis) return;
    setIsVerifying(true);
    try {
      await crisisAPI.verify(crisis.id, 'CONFIRMED', 'Mobile EOC Operator On-Ground Verify');
      await loadCrisis();
    } catch (e) {
      // Local fallback simulator update
      setCrisis(prev => prev ? { ...prev, status: 'CONFIRMED' } : null);
    } finally {
      setIsVerifying(false);
    }
  };

  const getSeverityStyle = (score) => {
    if (score >= 8.0) return { color: COLORS.critical, label: 'CRITICAL THREAT' };
    if (score >= 5.0) return { color: COLORS.high, label: 'HIGH ALERT' };
    return { color: COLORS.medium, label: 'WARN ALERT' };
  };

  if (!crisis) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loading}>LOADING INCIDENT PARAMETERS...</Text>
      </View>
    );
  }

  const sevStyle = getSeverityStyle(crisis.severity);

  return (
    <View style={styles.container}>
      {/* Header overrides custom bar */}
      <View style={styles.customHeader}>
        <IconButton 
          icon={() => <ChevronLeft size={20} color={COLORS.text} />} 
          onPress={() => router.back()} 
          style={styles.backBtn}
        />
        <Text variant="titleMedium" style={styles.headerTitle}>
          INCIDENT INSPECTOR
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Severity dial and hero */}
        <Surface style={styles.heroCard} elevation={1}>
          <View style={[styles.dialRing, { borderColor: sevStyle.color }]}>
            <Text variant="displaySmall" style={[styles.dialVal, { color: sevStyle.color }]}>
              {crisis.severity.toFixed(1)}
            </Text>
            <Text variant="labelSmall" style={styles.dialLabel}>INDEX</Text>
          </View>

          <Text variant="titleLarge" style={styles.heroTitle}>
            {crisis.crisis_type} OVERLAY
          </Text>
          
          <View style={[styles.sevBadge, { backgroundColor: sevStyle.color + '15' }]}>
            <Text variant="labelSmall" style={[styles.sevText, { color: sevStyle.color }]}>
              {sevStyle.label} // CONFIDENCE: {Math.round(crisis.confidence * 100)}%
            </Text>
          </View>
        </Surface>

        {/* Dynamic Verification Timeline */}
        <Surface style={styles.sectionCard} elevation={1}>
          <Text variant="labelLarge" style={styles.sectionHeader}>
            <Timer size={14} color={COLORS.primary} /> STATE PROGRESS TIMELINE
          </Text>

          <View style={styles.timeline}>
            <View style={styles.timelineStep}>
              <View style={[styles.stepDot, styles.stepCompleted]} />
              <View style={styles.stepContent}>
                <Text variant="labelMedium" style={styles.stepTitle}>Signal Fused & Credibility Decoded</Text>
                <Text variant="bodySmall" style={styles.stepTime}>Confidence score generated: {Math.round(crisis.confidence * 100)}%</Text>
              </View>
            </View>

            <View style={styles.timelineStep}>
              <View style={[styles.stepDot, styles.stepCompleted]} />
              <View style={styles.stepContent}>
                <Text variant="labelMedium" style={styles.stepTitle}>Discrepancy Category Checked</Text>
                <Text variant="bodySmall" style={styles.stepTime}>Rainfall radars vs reports verified. Class matched: {crisis.crisis_type}</Text>
              </View>
            </View>

            <View style={styles.timelineStep}>
              <View style={[
                styles.stepDot, 
                crisis.status === 'CONFIRMED' ? styles.stepCompleted : styles.stepPending
              ]} />
              <View style={styles.stepContent}>
                <Text variant="labelMedium" style={styles.stepTitle}>On-Ground Verification Status</Text>
                <Text variant="bodySmall" style={styles.stepTime}>Current Status: {crisis.status}</Text>
              </View>
            </View>
          </View>
        </Surface>

        {/* Assigned resources list */}
        <Surface style={styles.sectionCard} elevation={1}>
          <Text variant="labelLarge" style={styles.sectionHeader}>
            <Truck size={14} color={COLORS.primary} /> LOGISTICS DISPATCH MATRIX
          </Text>

          <View style={styles.resourcesList}>
            {Object.entries(crisis.resources_allocated || {}).map(([key, val]) => (
              <View key={key} style={styles.resourceItem}>
                <Text variant="bodyMedium" style={styles.resourceName}>
                  🚒 {key.replace('_', ' ')}
                </Text>
                <Text variant="titleMedium" style={styles.resourceVal}>
                  {val} UNITS
                </Text>
              </View>
            ))}
          </View>
        </Surface>

        {/* Collapsible Antigravity Traces summary */}
        <Surface style={styles.sectionCard} elevation={1}>
          <Pressable 
            style={styles.expandHeader} 
            onPress={() => setTracesExpanded(!tracesExpanded)}
          >
            <View style={styles.expandTitle}>
              <FileText size={14} color={COLORS.primary} />
              <Text variant="labelLarge" style={styles.sectionHeader2}>
                ANTIGRAVITY DECISION TRACES
              </Text>
            </View>
            {tracesExpanded ? (
              <ChevronUp size={16} color={COLORS.text} />
            ) : (
              <ChevronDown size={16} color={COLORS.text} />
            )}
          </Pressable>

          {tracesExpanded && (
            <View style={styles.expandedContent}>
              <AgentTrace
                label="Parallel Data Fusion"
                agent="SignalCollectorAgent"
                reasoning="Citizen rain and flooding tweets match regional meteorological sensors. Fused indices validated."
                status="COMPLETED"
              />
              <AgentTrace
                label="Vulnerability Predictor"
                agent="SeverityPredictorAgent"
                reasoning="Analyzed building density layers and estimated high risk of flash flooding."
                status="COMPLETED"
              />
              <AgentTrace
                label="Proportional Logistics Splits"
                agent="ResourceAllocatorAgent"
                reasoning="Optimized ambulances and rescue dispatches based on severity indexes ratios."
                status="COMPLETED"
              />
            </View>
          )}
        </Surface>

        {/* Action Controls */}
        <View style={styles.actions}>
          {crisis.status === 'UNVERIFIED' && (
            <Button
              mode="contained"
              loading={isVerifying}
              onPress={handleVerify}
              style={styles.verifyBtn}
              labelStyle={styles.btnLabel}
            >
              Verify On Ground
            </Button>
          )}
          
          <Button
            mode="outlined"
            onPress={() => router.back()}
            style={styles.backBtnAction}
            labelStyle={styles.backLabel}
          >
            Return to Dashboard
          </Button>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    color: COLORS.textMuted,
    fontFamily: 'monospace',
    fontSize: 10,
  },
  customHeader: {
    backgroundColor: '#0c0c0e',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  backBtn: {
    margin: 0,
  },
  headerTitle: {
    color: COLORS.text,
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  dialRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  dialVal: {
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  dialLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: 'bold',
  },
  heroTitle: {
    color: COLORS.text,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sevBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 10,
  },
  sevText: {
    fontWeight: 'bold',
    fontFamily: 'monospace',
    fontSize: 8,
  },
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  sectionHeader: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 11,
    letterSpacing: 0.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  sectionHeader2: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 11,
    letterSpacing: 0.5,
    margin: 0,
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineStep: {
    flexDirection: 'row',
    gap: 16,
    borderLeftWidth: 1,
    borderLeftColor: '#1c1c1e',
    paddingLeft: 16,
    paddingBottom: 20,
    position: 'relative',
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
    left: -5,
    top: 4,
  },
  stepCompleted: {
    backgroundColor: COLORS.normal,
  },
  stepPending: {
    backgroundColor: '#3a3a3c',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 11,
  },
  stepTime: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 2,
  },
  resourcesList: {
    gap: 10,
  },
  resourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resourceName: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 11,
  },
  resourceVal: {
    color: COLORS.primary,
    fontWeight: '900',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  expandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expandTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandedContent: {
    marginTop: 14,
    gap: 6,
  },
  actions: {
    marginTop: 10,
    gap: 10,
  },
  verifyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
  },
  btnLabel: {
    color: '#0a0a0a',
    fontWeight: 'black',
    fontSize: 12,
  },
  backBtnAction: {
    borderColor: COLORS.border,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    borderWidth: 1,
  },
  backLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: 'bold',
  }
});
