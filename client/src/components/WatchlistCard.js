import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { TMDB_IMAGE_BASE } from '../constants/config';
import GenreTag from './GenreTag';
import colors from '../constants/colors';

export default function WatchlistCard({ item, onRemove }) {
  const posterUrl = item.poster_path
    ? `${TMDB_IMAGE_BASE}${item.poster_path}`
    : null;
  const genres = Array.isArray(item.genres) ? item.genres : [];
  const rating = item.vote_average ? parseFloat(item.vote_average).toFixed(1) : null;

  return (
    <View style={styles.card}>
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Text style={{ fontSize: 28 }}>🎬</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.movie_title}</Text>

        {rating && (
          <View style={styles.ratingRow}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.rating}>{rating}</Text>
          </View>
        )}

        <View style={styles.genreRow}>
          {genres.slice(0, 3).map((g) => (
            <GenreTag key={g} genre={g} />
          ))}
        </View>
      </View>

      <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
        <Text style={styles.removeBtnText}>🗑</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  poster: { width: 70, height: 100 },
  posterPlaceholder: {
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, padding: 12 },
  title: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  star: { fontSize: 12 },
  rating: { color: colors.textSecondary, fontSize: 13, marginLeft: 4 },
  genreRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  removeBtn: { padding: 16 },
  removeBtnText: { fontSize: 20 },
});
