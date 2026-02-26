import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { TMDB_IMAGE_BASE, GENRE_MAP } from '../constants/config';
import GenreTag from './GenreTag';
import colors from '../constants/colors';

export default function RecommendationCard({ movie, onSave, isSaved }) {
  // movie can be a TMDB result object or a DB row
  const title = movie.title || movie.movie_title;
  const posterPath = movie.poster_path;
  const posterUrl = posterPath ? `${TMDB_IMAGE_BASE}${posterPath}` : null;
  const rating = movie.vote_average ? parseFloat(movie.vote_average).toFixed(1) : null;
  const recommendedBy = movie.recommended_by || null;

  // Genres: TMDB result has genre_ids, DB row has genres array
  const genres = movie.genres
    ? (Array.isArray(movie.genres) ? movie.genres : [])
    : (movie.genre_ids || []).map((id) => GENRE_MAP[id]).filter(Boolean);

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
        <Text style={styles.title} numberOfLines={2}>{title}</Text>

        {rating && (
          <View style={styles.ratingRow}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.rating}>{rating}</Text>
          </View>
        )}

        {recommendedBy && (
          <Text style={styles.recommendedBy}>Liked by {recommendedBy}</Text>
        )}

        <View style={styles.genreRow}>
          {genres.slice(0, 3).map((g) => (
            <GenreTag key={g} genre={g} />
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, isSaved && styles.saveBtnSaved]}
        onPress={onSave}
        disabled={isSaved}
      >
        <Text style={styles.saveBtnText}>{isSaved ? '✓' : '+'}</Text>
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
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  star: { fontSize: 12 },
  rating: { color: colors.textSecondary, fontSize: 13, marginLeft: 4 },
  recommendedBy: { color: colors.accent, fontSize: 11, marginBottom: 6 },
  genreRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 12,
  },
  saveBtnSaved: { backgroundColor: colors.success },
  saveBtnText: { color: colors.text, fontSize: 18, fontWeight: '700' },
});
