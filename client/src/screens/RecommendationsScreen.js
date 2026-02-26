import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getRecommendations, getCollaborativeRecs, addToWatchlist } from '../api/api';
import useAuth from '../hooks/useAuth';
import { GENRE_MAP } from '../constants/config';
import RecommendationCard from '../components/RecommendationCard';
import colors from '../constants/colors';

export default function RecommendationsScreen() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());

  const loadRecs = useCallback(async () => {
    try {
      const [recRes, colRes] = await Promise.allSettled([
        getRecommendations(user.id),
        getCollaborativeRecs(user.id),
      ]);

      const newSections = [];

      if (recRes.status === 'fulfilled' && recRes.value.data.length > 0) {
        newSections.push({
          title: 'Based on Your Taste',
          data: recRes.value.data,
        });
      }

      if (colRes.status === 'fulfilled' && colRes.value.data.length > 0) {
        newSections.push({
          title: 'From Your Matches',
          data: colRes.value.data,
        });
      }

      setSections(newSections);
    } catch (err) {
      console.error('Load recs error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadRecs();
    }, [loadRecs])
  );

  function handleRefresh() {
    setRefreshing(true);
    loadRecs();
  }

  async function handleSave(movie) {
    const id = movie.id || movie.tmdb_movie_id;
    if (savedIds.has(id)) return;

    const genres = movie.genres
      ? (Array.isArray(movie.genres) ? movie.genres : [])
      : (movie.genre_ids || []).map((gId) => GENRE_MAP[gId]).filter(Boolean);

    try {
      await addToWatchlist({
        tmdb_movie_id: movie.id || movie.tmdb_movie_id,
        movie_title: movie.title || movie.movie_title,
        poster_path: movie.poster_path,
        genres,
        vote_average: movie.vote_average || 0,
      });
      setSavedIds((prev) => new Set([...prev, id]));
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save to watchlist.';
      Alert.alert('Error', msg);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item, index) => `${item.id || item.tmdb_movie_id}-${index}`}
        renderItem={({ item }) => (
          <RecommendationCard
            movie={item}
            onSave={() => handleSave(item)}
            isSaved={savedIds.has(item.id || item.tmdb_movie_id)}
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>For You</Text>
            <Text style={styles.subtitle}>Personalized movie recommendations</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>⭐</Text>
            <Text style={styles.emptyTitle}>No Recommendations Yet</Text>
            <Text style={styles.emptySubtitle}>
              Add favorite movies and start swiping to get personalized picks!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  header: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 8 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  sectionHeader: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: colors.background,
  },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  empty: { alignItems: 'center', paddingTop: 80, padding: 24 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { color: colors.text, fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
