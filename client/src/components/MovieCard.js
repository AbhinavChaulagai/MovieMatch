import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TMDB_IMAGE_BASE } from '../constants/config';
import GenreTag from './GenreTag';
import colors from '../constants/colors';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - 32;
const CARD_HEIGHT = height * 0.62;

export default function MovieCard({ movie }) {
  const posterUrl = movie.poster_path
    ? `${TMDB_IMAGE_BASE}${movie.poster_path}`
    : null;

  const genres = Array.isArray(movie.genres) ? movie.genres : [];

  return (
    <View style={styles.card}>
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Text style={styles.posterEmoji}>🎬</Text>
        </View>
      )}

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.85)', 'rgba(0,0,0,0.97)']}
        style={styles.gradient}
      >
        <Text style={styles.title} numberOfLines={2}>{movie.movie_title}</Text>
        <View style={styles.genreRow}>
          {genres.slice(0, 3).map((g) => (
            <GenreTag key={g} genre={g} />
          ))}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  poster: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  posterPlaceholder: {
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterEmoji: { fontSize: 64 },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 24,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
