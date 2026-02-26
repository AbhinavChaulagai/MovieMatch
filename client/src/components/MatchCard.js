import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../constants/colors';

function getMatchLabel(score) {
  if (score >= 80) return { label: 'Perfect Match', color: '#4CAF50' };
  if (score >= 50) return { label: 'Great Match', color: '#FF9800' };
  return { label: 'Good Match', color: colors.accent };
}

export default function MatchCard({ match }) {
  const score = parseFloat(match.compatibility_score) || 0;
  const { label, color } = getMatchLabel(score);
  const initial = (match.matched_username || '?')[0].toUpperCase();

  return (
    <View style={styles.card}>
      <View style={[styles.avatar, { backgroundColor: color + '33' }]}>
        <Text style={[styles.avatarText, { color }]}>{initial}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.username}>{match.matched_username}</Text>
        <Text style={styles.common}>{match.common_count} movies in common</Text>

        <View style={styles.barContainer}>
          <View style={[styles.barFill, { width: `${Math.min(score, 100)}%`, backgroundColor: color }]} />
        </View>
      </View>

      <View style={styles.scoreColumn}>
        <Text style={[styles.scoreText, { color }]}>{Math.round(score)}%</Text>
        <View style={[styles.badge, { borderColor: color }]}>
          <Text style={[styles.badgeText, { color }]}>{label}</Text>
        </View>
        <Text style={styles.chatHint}>💬 Chat</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 22, fontWeight: '700' },
  info: { flex: 1 },
  username: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  common: { color: colors.textSecondary, fontSize: 12, marginBottom: 8 },
  barContainer: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 2 },
  scoreColumn: { alignItems: 'flex-end', marginLeft: 12 },
  scoreText: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  badge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 10, fontWeight: '600' },
  chatHint: { color: colors.textSecondary, fontSize: 11, marginTop: 6 },
});
