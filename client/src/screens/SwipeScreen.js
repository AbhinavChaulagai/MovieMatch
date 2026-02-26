import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import * as Notifications from 'expo-notifications';
import { getSwipeFeed, recordSwipe } from '../api/api';
import useAuth from '../hooks/useAuth';
import MovieCard from '../components/MovieCard';
import colors from '../constants/colors';

const { width } = Dimensions.get('window');

export default function SwipeScreen() {
  const { user } = useAuth();
  const swiperRef = useRef(null);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cardIndex, setCardIndex] = useState(0);
  const [matchModal, setMatchModal] = useState(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setCardIndex(0);
    try {
      const res = await getSwipeFeed();
      setMovies(res.data);
    } catch (err) {
      console.error('Load feed error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function handleSwipe(index, direction) {
    const movie = movies[index];
    if (!movie) return;

    try {
      const res = await recordSwipe(movie.tmdb_movie_id, direction);
      if (direction === 'right' && res.data.matches && res.data.matches.length > 0) {
        const match = res.data.matches[0];
        setMatchModal(match);
        scheduleMatchNotification(match);
      }
    } catch (err) {
      console.error('Swipe record error:', err);
    }
  }

  async function scheduleMatchNotification(match) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "It's a Match! 🎬",
          body: `You and ${match.matchedUser?.username || 'someone'} both love the same movies!`,
          data: { matchId: match.id },
        },
        trigger: null, // send immediately
      });
    } catch (err) {
      console.log('Notification error:', err);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading movies...</Text>
      </View>
    );
  }

  if (movies.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>🎬</Text>
        <Text style={styles.emptyTitle}>All Caught Up!</Text>
        <Text style={styles.emptySubtitle}>
          You've swiped through all available movies. Check back later!
        </Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={loadFeed}>
          <Text style={styles.refreshBtnText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
        <Text style={styles.headerSubtitle}>{movies.length - cardIndex} movies left</Text>
      </View>

      <View style={styles.swiperContainer}>
        <Swiper
          ref={swiperRef}
          cards={movies}
          cardIndex={cardIndex}
          renderCard={(movie) => movie ? <MovieCard movie={movie} /> : null}
          onSwipedLeft={(index) => {
            setCardIndex(index + 1);
            handleSwipe(index, 'left');
          }}
          onSwipedRight={(index) => {
            setCardIndex(index + 1);
            handleSwipe(index, 'right');
          }}
          onSwipedAll={() => setCardIndex(movies.length)}
          backgroundColor="transparent"
          stackSize={3}
          stackSeparation={14}
          cardVerticalMargin={0}
          cardHorizontalMargin={16}
          overlayLabels={{
            left: {
              title: 'NOPE',
              style: {
                label: {
                  backgroundColor: colors.accent,
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: '800',
                  borderRadius: 8,
                  padding: 8,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-start',
                  marginTop: 20,
                  marginLeft: -20,
                },
              },
            },
            right: {
              title: 'LIKE',
              style: {
                label: {
                  backgroundColor: colors.success,
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: '800',
                  borderRadius: 8,
                  padding: 8,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  marginTop: 20,
                  marginLeft: 20,
                },
              },
            },
          }}
          animateCardOpacity
          swipeBackCard
        />
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.nopeBtn]}
          onPress={() => swiperRef.current?.swipeLeft()}
        >
          <Text style={styles.actionBtnText}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.likeBtn]}
          onPress={() => swiperRef.current?.swipeRight()}
        >
          <Text style={styles.actionBtnText}>♥</Text>
        </TouchableOpacity>
      </View>

      {/* Match Modal */}
      <Modal visible={!!matchModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalEmoji}>🎉</Text>
            <Text style={styles.modalTitle}>It's a Match!</Text>
            <Text style={styles.modalSubtitle}>
              You and{' '}
              <Text style={styles.modalHighlight}>
                {matchModal?.matchedUser?.username || 'someone'}
              </Text>{' '}
              have great taste in movies!
            </Text>
            {matchModal && (
              <Text style={styles.modalScore}>
                Compatibility: {Math.round(parseFloat(matchModal.compatibility_score))}%
              </Text>
            )}
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => setMatchModal(null)}
            >
              <Text style={styles.modalBtnText}>Keep Swiping</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText: { color: colors.textSecondary, marginTop: 12, fontSize: 15 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { color: colors.text, fontSize: 24, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  refreshBtn: { backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14 },
  refreshBtnText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  header: { paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10 },
  headerTitle: { color: colors.text, fontSize: 28, fontWeight: '800' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
  swiperContainer: { flex: 1 },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    paddingVertical: 20,
    paddingBottom: 30,
  },
  actionBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  nopeBtn: { backgroundColor: colors.card, borderWidth: 2, borderColor: colors.accent },
  likeBtn: { backgroundColor: colors.accent },
  actionBtnText: { fontSize: 24, color: colors.text },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  modalEmoji: { fontSize: 56, marginBottom: 16 },
  modalTitle: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 12 },
  modalSubtitle: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 12 },
  modalHighlight: { color: colors.accent, fontWeight: '700' },
  modalScore: { color: colors.success, fontSize: 20, fontWeight: '700', marginBottom: 24 },
  modalBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  modalBtnText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
