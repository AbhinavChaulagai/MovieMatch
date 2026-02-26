import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addFavorite } from '../api/api';
import { TMDB_IMAGE_BASE } from '../constants/config';
import MovieSearchModal from '../components/MovieSearchModal';
import useAuth from '../hooks/useAuth';
import colors from '../constants/colors';

const MAX_FAVORITES = 5;

export default function PickFavoritesScreen({ navigation, route }) {
  const { login } = useAuth();
  // Credentials passed from RegisterScreen (not yet stored in context)
  const { pendingToken, pendingUser } = route.params || {};
  const [favorites, setFavorites] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Pre-store token so API calls (search, addFavorite) work before full login
  React.useEffect(() => {
    if (pendingToken) {
      AsyncStorage.setItem('token', pendingToken);
    }
  }, [pendingToken]);

  function handleSelect(movie) {
    if (favorites.some((f) => f.tmdb_movie_id === movie.tmdb_movie_id)) return;
    if (favorites.length >= MAX_FAVORITES) {
      Alert.alert('Limit Reached', `You can only pick ${MAX_FAVORITES} favorites.`);
      return;
    }
    setFavorites((prev) => [...prev, movie]);
  }

  function handleRemove(tmdbId) {
    setFavorites((prev) => prev.filter((f) => f.tmdb_movie_id !== tmdbId));
  }

  async function handleSave() {
    if (favorites.length < 1) {
      Alert.alert('Add Favorites', 'Please add at least one favorite movie.');
      return;
    }

    setSaving(true);
    try {
      // Temporarily store token so the api interceptor can attach it to addFavorite calls
      await AsyncStorage.setItem('token', pendingToken);
      await Promise.all(favorites.map((m) => addFavorite(m)));
      // Finalize login — sets isAuthenticated = true → RootNavigator shows AppNavigator
      await login(pendingToken, pendingUser);
    } catch (err) {
      Alert.alert('Error', 'Failed to save favorites. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const selectedIds = favorites.map((f) => f.tmdb_movie_id);

  function renderFavorite({ item }) {
    const posterUrl = item.poster_path
      ? `${TMDB_IMAGE_BASE}${item.poster_path}`
      : null;

    return (
      <View style={styles.favItem}>
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.favPoster} />
        ) : (
          <View style={[styles.favPoster, styles.posterPlaceholder]}>
            <Text style={{ fontSize: 24 }}>🎬</Text>
          </View>
        )}
        <View style={styles.favInfo}>
          <Text style={styles.favTitle} numberOfLines={2}>{item.movie_title}</Text>
          <Text style={styles.favGenres} numberOfLines={1}>{item.genres.join(', ')}</Text>
        </View>
        <TouchableOpacity onPress={() => handleRemove(item.tmdb_movie_id)} style={styles.removeBtn}>
          <Text style={styles.removeBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pick Your Favorites</Text>
      <Text style={styles.subtitle}>
        Choose up to {MAX_FAVORITES} movies you love.
        We'll use these to find your matches!
      </Text>

      <View style={styles.progressRow}>
        {Array.from({ length: MAX_FAVORITES }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i < favorites.length && styles.dotActive]}
          />
        ))}
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.tmdb_movie_id.toString()}
        renderItem={renderFavorite}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No movies selected yet. Tap + to add.</Text>
        }
      />

      <View style={styles.footer}>
        {favorites.length < MAX_FAVORITES && (
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.addBtnText}>+ Add Movie ({favorites.length}/{MAX_FAVORITES})</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.btnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>
            {saving ? 'Saving...' : "Let's Go! →"}
          </Text>
        </TouchableOpacity>
      </View>

      <MovieSearchModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSelect={(movie) => {
          handleSelect(movie);
        }}
        selectedIds={selectedIds}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 60 },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 20,
    lineHeight: 20,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.accent },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16 },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },
  favItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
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
  favTitle: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 4 },
  favGenres: { color: colors.textSecondary, fontSize: 12 },
  removeBtn: { padding: 16 },
  removeBtnText: { color: colors.textSecondary, fontSize: 16 },
  footer: { padding: 16, gap: 10 },
  addBtn: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  addBtnText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  saveBtnText: { color: colors.text, fontSize: 17, fontWeight: '700' },
});
