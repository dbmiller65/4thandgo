import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import Slider from '@react-native-community/slider';
import {useGameStore} from '../store/useGameStore';
import {getRecommendation as getNFLRecommendation} from '../engine/nflModel';
import {getRecommendation as getCFBRecommendation} from '../engine/cfbModel';
import FootballFieldSlider from '../components/FootballFieldSlider';
import NFLLogo from '../assets/images/NFL.svg';
import CFBLogo from '../assets/images/CFB.svg';

export default function InputScreen({navigation}: any) {
  
  const {
    league,
    yardsToEndzone,
    yardsToGo,
    scoreStatus,
    pointDifferential,
    quarter,
    minutesRemaining,
    timeoutsRemaining,
    offenseStrength,
    defenseStrength,
    setLeague,
    setYardsToEndzone,
    setYardsToGo,
    setScoreStatus,
    setPointDifferential,
    setQuarter,
    setMinutesRemaining,
    setTimeoutsRemaining,
    setRecommendation,
  } = useGameStore();

  const handleGetRecommendation = () => {
    const scenario = {
      league,
      yardsToEndzone,
      yardsToGo,
      scoreStatus,
      pointDifferential,
      quarter,
      minutesRemaining,
      timeoutsRemaining,
      offenseStrength,
      defenseStrength,
    };

    const result =
      league === 'NFL'
        ? getNFLRecommendation(scenario)
        : getCFBRecommendation(scenario);

    setRecommendation(
      result.decision,
      result.confidence,
      result.headline,
      result.reasons,
      result.winProbabilities,
      result.conversionProbability,
      result.fgMakeProbability,
    );

    navigation.navigate('Recommendation');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>4th & Decision</Text>
          <Text style={styles.subtitle}>NFL & CFB Play Caller</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>League</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleButton, league === 'NFL' && styles.toggleButtonActive]}
              onPress={() => setLeague('NFL')}>
              <View style={styles.logoContainer}>
                <NFLLogo width={24} height={24} />
                <Text style={[styles.toggleText, league === 'NFL' && styles.toggleTextActive]}>NFL</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, league === 'CFB' && styles.toggleButtonActive]}
              onPress={() => setLeague('CFB')}>
              <View style={styles.logoContainer}>
                <CFBLogo width={24} height={24} />
                <Text style={[styles.toggleText, league === 'CFB' && styles.toggleTextActive]}>CFB</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Field Position</Text>
          <Text style={styles.fieldPositionLabel}>
            {yardsToEndzone <= 50 ? 'Opp' : 'Own'} {yardsToEndzone <= 50 ? yardsToEndzone : 100 - yardsToEndzone}
          </Text>
          <FootballFieldSlider
            yardsToEndzone={yardsToEndzone}
            onValueChange={setYardsToEndzone}
          />
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Yards to Go</Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => setYardsToGo(Math.max(1, yardsToGo - 1))}>
              <Text style={styles.stepperText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.stepperValue}>{yardsToGo}</Text>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => setYardsToGo(Math.min(30, yardsToGo + 1))}>
              <Text style={styles.stepperText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Score Status</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleButton, scoreStatus === 'winning' && styles.toggleButtonActive]}
              onPress={() => setScoreStatus('winning')}>
              <Text style={[styles.toggleText, scoreStatus === 'winning' && styles.toggleTextActive]}>Winning</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, scoreStatus === 'tied' && styles.toggleButtonActive]}
              onPress={() => setScoreStatus('tied')}>
              <Text style={[styles.toggleText, scoreStatus === 'tied' && styles.toggleTextActive]}>Tied</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, scoreStatus === 'losing' && styles.toggleButtonActive]}
              onPress={() => setScoreStatus('losing')}>
              <Text style={[styles.toggleText, scoreStatus === 'losing' && styles.toggleTextActive]}>Losing</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Quarter</Text>
          <View style={styles.toggleRow}>
            {(['Q1', 'Q2', 'Q3', 'Q4'] as const).map(q => (
              <TouchableOpacity
                key={q}
                style={[styles.toggleButton, quarter === q && styles.toggleButtonActive]}
                onPress={() => setQuarter(q)}>
                <Text style={[styles.toggleText, quarter === q && styles.toggleTextActive]}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Minutes Remaining: {minutesRemaining}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={15}
            step={1}
            value={minutesRemaining}
            onValueChange={setMinutesRemaining}
            minimumTrackTintColor="#2C5F8A"
            maximumTrackTintColor="#1E293B"
            thumbTintColor="#2C5F8A"
          />
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Timeouts Remaining</Text>
          <View style={styles.toggleRow}>
            {[0, 1, 2, 3].map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.toggleButton, timeoutsRemaining === t && styles.toggleButtonActive]}
                onPress={() => setTimeoutsRemaining(t)}>
                <Text style={[styles.toggleText, timeoutsRemaining === t && styles.toggleTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{height: 100}} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={handleGetRecommendation}
          style={styles.mainButton}>
          <Text style={styles.mainButtonText}>GET RECOMMENDATION</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 8,
  },
  inputSection: {
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldPositionLabel: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#2C5F8A',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#F8FAFC',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  stepperButton: {
    backgroundColor: '#2C5F8A',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: 'bold',
  },
  stepperValue: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: 'bold',
    minWidth: 60,
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    padding: 16,
  },
  mainButton: {
    backgroundColor: '#F59E0B',
    padding: 16,
    borderRadius: 12,
  },
  mainButtonText: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
