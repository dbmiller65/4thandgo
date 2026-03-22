import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import {useGameStore} from '../store/useGameStore';

export default function RecommendationScreen({navigation}: any) {
  const {
    recommendation,
    confidence,
    headline,
    reasons,
    winProbabilities,
    conversionProbability,
    fgMakeProbability,
    league,
    yardsToEndzone,
    yardsToGo,
  } = useGameStore();

  if (!recommendation || !winProbabilities) {
    navigation.goBack();
    return null;
  }

  const getVerdictColor = () => {
    switch (recommendation) {
      case 'GO FOR IT':
        return '#22C55E';
      case 'KICK FIELD GOAL':
        return '#F59E0B';
      case 'PUNT':
        return '#3B82F6';
      default:
        return '#2C5F8A';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <View
            style={[styles.verdictPill, {backgroundColor: getVerdictColor()}]}>
            <Text style={styles.verdictText}>{recommendation}</Text>
          </View>

          <Text style={styles.confidence}>{confidence}</Text>
          <Text style={styles.headline}>{headline}</Text>
        </View>

        <View style={styles.reasonsBox}>
          <Text style={styles.sectionLabel}>WHY</Text>
          {reasons.map((reason, index) => (
            <View key={index} style={styles.reasonItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.reasonText}>{reason}</Text>
            </View>
          ))}
        </View>

        <View style={styles.successBox}>
          <Text style={styles.sectionLabel}>CHANCE OF SUCCESS</Text>
          <View style={styles.successRow}>
            <Text style={styles.successLabel}>Making a 1st down:</Text>
            <Text style={styles.successValue}>{conversionProbability}%</Text>
          </View>
          {yardsToEndzone <= 50 && (
            <View style={styles.successRow}>
              <Text style={styles.successLabel}>Making the field goal:</Text>
              <Text style={styles.successValue}>{fgMakeProbability}%</Text>
            </View>
          )}
        </View>

        <View style={{height: 120}} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Text style={styles.buttonText}>← Adjust</Text>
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
    marginTop: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  verdictPill: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 24,
    marginBottom: 12,
  },
  verdictText: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  confidence: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  headline: {
    color: '#F8FAFC',
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 24,
  },
  reasonsBox: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: 1,
  },
  reasonItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  bullet: {
    color: '#2C5F8A',
    fontSize: 16,
    marginRight: 8,
  },
  reasonText: {
    color: '#F8FAFC',
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },
  successBox: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  successRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  successLabel: {
    color: '#94A3B8',
    fontSize: 15,
  },
  successValue: {
    color: '#F59E0B',
    fontSize: 20,
    fontWeight: 'bold',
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
  backButton: {
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 12,
  },
  buttonText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
