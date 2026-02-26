import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getFavorites } from '../api/api';
import useAuth from '../hooks/useAuth';
import { TMDB_IMAGE_BASE } from '../constants/config';
import GenreTag from '../components/GenreTag';
import colors from '../constants/colors';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    try {
      const res = await getFavorites(user.id);
      setFavorites(res.data);
    } catch (err) {
      console.error('Load favorites error:', err);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  function handleLogout() {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) logout();
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]);
    }
  }

  function renderFavorite({ item }) {
    const posterUrl = item.poster_path
      ? `${TMDB_IMAGE_BASE}${item.poster_path}`
      : null;
    const genres = Array.isArray(item.genres) ? item.genres : [];

    return (
      <View style={styles.favItem}>
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.favPoster} />
        ) : (
          <View style={[styles.favPoster, styles.posterPlaceholder]}>
            <Text style={{ fontSize: 20 }}>🎬</Text>
          </View>
        )}
        <View style={styles.favInfo}>
          <Text style={styles.favTitle} numberOfLines={2}>{item.movie_title}</Text>
          <View style={styles.genreRow}>
            {genres.slice(0, 3).map((g) => (
              <GenreTag key={g} genre={g} />
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderFavorite}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            {/* Profile Header */}
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.username?.[0]?.toUpperCase() || '?'}
                </Text>
              </View>
              <Text style={styles.username}>{user?.username}</Text>
              <Text style={styles.email}>{user?.email}</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{favorites.length}</Text>
                <Text style={styles.statLabel}>Favorites</Text>
              </View>
            </View>

            {/* Favorites Header */}
            <Text style={styles.sectionTitle}>Favorite Movies</Text>
            {loading && <ActivityIndicator color={colors.accent} style={{ marginVertical: 20 }} />}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>No favorites added yet.</Text>
          ) : null
        }
        ListFooterComponent={
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingBottom: 40 },
  profileHeader: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: colors.text, fontSize: 34, fontWeight: '800' },
  username: { color: colors.text, fontSize: 22, fontWeight: '700', marginBottom: 4 },
  email: { color: colors.textSecondary, fontSize: 14 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  statBox: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.accent, fontSize: 28, fontWeight: '800' },
  statLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  favItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  favPoster: { width: 55, height: 82 },
  posterPlaceholder: {
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favInfo: { flex: 1, padding: 12 },
  favTitle: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 6 },
  genreRow: { flexDirection: 'row', flexWrap: 'wrap' },
  logoutBtn: {
    margin: 16,
    marginTop: 32,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  logoutBtnText: { color: colors.accent, fontSize: 16, fontWeight: '700' },
});
