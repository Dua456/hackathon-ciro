import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { Text, Surface, IconButton } from 'react-native-paper';
import { Check, AlertCircle } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';

const INITIAL_ALERTS = [
  { 
    id: "alert_1", 
    title: "PUBLIC FLOOD DISPATCH", 
    bodyEn: "🚨 EMERGENCY MONSOON WARNING: University Road gulshan flooding. Seek high ground.", 
    bodyUr: "🚨 شدید سیلابی وارننگ: گلشن اقبال یونیورسٹی روڈ پر طغیانی۔ محفوظ مقامات پر منتقل ہو جائیں۔",
    category: "PUBLIC", 
    isCritical: true, 
    read: false 
  },
  { 
    id: "alert_2", 
    title: "LOGISTICS FLEETS ALLOCATED", 
    bodyEn: "🚒 2 Rescue Teams and 4 Ambulances dispatched to Gulshan sector C center.", 
    bodyUr: "🚒 ۲ ریسکیو ٹیمیں اور ۴ ایمبولینسز گلشن سیکٹر سی روانہ کر دی گئی ہیں۔",
    category: "RESOURCE", 
    isCritical: false, 
    read: false 
  },
  { 
    id: "alert_3", 
    title: "FALSE ALARM RETRACTED BULLETIN", 
    bodyEn: "⚠️ Retracting flash flood warning for Clifton coastal blocks. Radar confirmed dry zones.", 
    bodyUr: "⚠️ کلفٹن ساحلی پٹی پر سیلاب کی وارننگ واپس لے لی گئی ہے۔ ریڈار نے صورتحال معمول پر ہونے کی تصدیق کی ہے۔",
    category: "SYSTEM", 
    isCritical: false, 
    read: true 
  }
];

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);

  const markAsRead = (id) => {
    setAlerts(prev => prev.map(al => al.id === id ? { ...al, read: true } : al));
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {alerts.map((al) => (
          <Surface 
            key={al.id} 
            style={[
              styles.card, 
              al.read && styles.readCard,
              al.isCritical && styles.criticalCard
            ]} 
            elevation={1}
          >
            <View style={styles.header}>
              <View style={styles.titleContainer}>
                <AlertCircle size={14} color={al.isCritical ? COLORS.critical : COLORS.accent} />
                <Text variant="labelMedium" style={[styles.title, al.isCritical && styles.criticalText]}>
                  {al.title}
                </Text>
              </View>

              {!al.read && (
                <IconButton 
                  icon={() => <Check size={14} color={COLORS.low} />} 
                  onPress={() => markAsRead(al.id)}
                  style={styles.markBtn}
                />
              )}
            </View>

            {/* Bilingual texts rendering */}
            <View style={styles.body}>
              <Text variant="bodyMedium" style={styles.english}>
                {al.bodyEn}
              </Text>
              <Text variant="bodyMedium" style={styles.urdu}>
                {al.bodyUr}
              </Text>
            </View>

            <View style={styles.footer}>
              <Text variant="labelSmall" style={styles.categoryBadge}>
                {al.category} CHANNEL
              </Text>
              <Text variant="labelSmall" style={styles.timeText}>
                14:13 // EOC DISPATCH
              </Text>
            </View>
          </Surface>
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
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.border,
  },
  readCard: {
    opacity: 0.5,
  },
  criticalCard: {
    borderLeftColor: COLORS.critical,
    backgroundColor: 'rgba(255, 51, 51, 0.02)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.accent,
    fontWeight: 'black',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  criticalText: {
    color: COLORS.critical,
  },
  markBtn: {
    margin: 0,
    backgroundColor: 'rgba(0, 204, 68, 0.05)',
  },
  body: {
    gap: 8,
    marginBottom: 12,
  },
  english: {
    color: COLORS.text,
    lineHeight: 18,
  },
  urdu: {
    color: '#38bdf8',
    lineHeight: 22,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#1c1c1e',
    paddingTop: 10,
  },
  categoryBadge: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
  },
  timeText: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
  }
});
