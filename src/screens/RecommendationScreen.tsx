import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share,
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

  const handleShare = async () => {
    try {
      await Share.share({
        message: `4th & Decision: ${recommendation}\n\n${headline}\n\nLeague: ${league} | Position: Opp ${yardsToEndzone} | 4th & ${yardsToGo}\n\nGet the app!`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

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

        <View style={styles.statsBox}>
          <Text style={styles.sectionLabel}>THE NUMBERS</Text>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Go for it:</Text>
            <Text style={[styles.statValue, {color: '#22C55E'}]}>
              {winProbabilities.goForIt}%
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Field goal:</Text>
            <Text style={[styles.statValue, {color: '#F59E0B'}]}>
              {winProbabilities.fieldGoal}%
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Punt:</Text>
            <Text style={[styles.statValue, {color: '#3B82F6'}]}>
              {winProbabilities.punt}%
            </Text>
          </View>
        </View>

        <View style={{height: 120}} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.button, styles.backButton]}>
            <Text style={styles.buttonText}>← Adjust</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleShare}
            style={[styles.button, styles.shareButton]}>
            <Text style={styles.buttonText}>Share</Text>
          </TouchableOpacity>
        </View>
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
  statsBox: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 15,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '600',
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
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
  },
  backButton: {
    backgroundColor: '#1E293B',
  },
  shareButton: {
    backgroundColor: '#2C5F8A',
  },
  buttonText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
