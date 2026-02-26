import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { searchMovies } from '../api/api';
import { TMDB_IMAGE_BASE, GENRE_MAP } from '../constants/config';
import colors from '../constants/colors';

export default function MovieSearchModal({ visible, onClose, onSelect, selectedIds = [] }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async (text) => {
    setQuery(text);
    if (text.trim().length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const res = await searchMovies(text.trim());
      setResults(res.data.results || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleSelect(movie) {
    const genreNames = (movie.genre_ids || [])
      .map((id) => GENRE_MAP[id])
      .filter(Boolean);

    onSelect({
      tmdb_movie_id: movie.id,
      movie_title: movie.title,
      poster_path: movie.poster_path,
      genres: genreNames,
    });
  }

  function renderItem({ item }) {
    const isSelected = selectedIds.includes(item.id);
    const posterUrl = item.poster_path
      ? `${TMDB_IMAGE_BASE}${item.poster_path}`
      : null;

    return (
      <TouchableOpacity
        style={[styles.resultItem, isSelected && styles.resultSelected]}
        onPress={() => handleSelect(item)}
        disabled={isSelected}
      >
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Text style={styles.posterEmoji}>🎬</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.movieTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.year}>
            {item.release_date ? item.release_date.substring(0, 4) : '—'}
          </Text>
          {isSelected && <Text style={styles.selectedBadge}>✓ Selected</Text>}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Search Movies</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Done</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search for a movie..."
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={handleSearch}
          autoFocus
        />

        {loading ? (
          <ActivityIndicator color={colors.accent} style={styles.loader} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  closeBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeBtnText: { color: colors.text, fontWeight: '600' },
  searchInput: {
    margin: 16,
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loader: { marginTop: 32 },
  list: { paddingHorizontal: 16 },
  resultItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultSelected: { borderColor: colors.accent, opacity: 0.7 },
  poster: { width: 60, height: 90 },
  posterPlaceholder: {
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterEmoji: { fontSize: 24 },
  info: { flex: 1, padding: 12, justifyContent: 'center' },
  movieTitle: { color: colors.text, fontSize: 15, fontWeight: '600', marginBottom: 4 },
  year: { color: colors.textSecondary, fontSize: 13 },
  selectedBadge: { color: colors.accent, fontSize: 12, fontWeight: '700', marginTop: 4 },
});
