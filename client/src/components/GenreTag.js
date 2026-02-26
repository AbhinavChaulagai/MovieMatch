import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../constants/colors';

export default function GenreTag({ genre }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.text}>{genre}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    backgroundColor: 'rgba(229, 9, 20, 0.2)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.4)',
  },
  text: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '600',
  },
});
