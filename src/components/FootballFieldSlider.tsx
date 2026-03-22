import React from 'react';
import {View, Text, StyleSheet, Dimensions} from 'react-native';
import Slider from '@react-native-community/slider';

interface FootballFieldSliderProps {
  yardsToEndzone: number;
  onValueChange: (value: number) => void;
}

export default function FootballFieldSlider({
  yardsToEndzone,
  onValueChange,
}: FootballFieldSliderProps) {
  const screenWidth = Dimensions.get('window').width - 32; // Account for padding

  return (
    <View style={styles.container}>
      {/* Field background */}
      <View style={styles.field}>
        {/* Yard lines - showing both sides */}
        {[10, 20, 30, 40].map(yard => (
          <View
            key={`own-${yard}`}
            style={[
              styles.yardLine,
              {left: `${((50 - yard) / 100) * 100}%`},
            ]}>
            <Text style={styles.yardNumber}>{yard}</Text>
          </View>
        ))}
        {[10, 20, 30, 40].map(yard => (
          <View
            key={`opp-${yard}`}
            style={[
              styles.yardLine,
              {left: `${((50 + yard) / 100) * 100}%`},
            ]}>
            <Text style={styles.yardNumber}>{yard}</Text>
          </View>
        ))}
        
        {/* Midfield line (50) */}
        <View style={[styles.yardLine, styles.midfield, {left: '50%'}]}>
          <Text style={styles.yardNumber}>50</Text>
        </View>

        {/* Endzone labels */}
        <View style={styles.endzoneLeft}>
          <Text style={styles.endzoneText}>OWN</Text>
        </View>
        <View style={styles.endzoneRight}>
          <Text style={styles.endzoneText}>OPP</Text>
        </View>
      </View>

      {/* Simple orange slider - inverted so left=Own, right=Opp */}
      <Slider
        style={styles.slider}
        minimumValue={1}
        maximumValue={99}
        step={1}
        value={100 - yardsToEndzone}
        onValueChange={(value) => onValueChange(100 - value)}
        minimumTrackTintColor="transparent"
        maximumTrackTintColor="transparent"
        thumbTintColor="#F59E0B"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 100,
    marginBottom: 4,
    marginTop: 0,
    position: 'relative',
  },
  field: {
    height: 60,
    backgroundColor: '#2D5016',
    borderRadius: 8,
    position: 'relative',
    borderWidth: 2,
    borderColor: '#F8FAFC',
    overflow: 'hidden',
  },
  yardLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#F8FAFC',
    opacity: 0.3,
  },
  midfield: {
    opacity: 0.6,
    width: 3,
  },
  yardNumber: {
    position: 'absolute',
    top: 2,
    left: 4,
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: 'bold',
    opacity: 0.5,
  },
  endzoneLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 30,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  endzoneRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 30,
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  endzoneText: {
    color: '#F8FAFC',
    fontSize: 8,
    fontWeight: 'bold',
    transform: [{rotate: '90deg'}],
  },
  slider: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 10,
  },
});
