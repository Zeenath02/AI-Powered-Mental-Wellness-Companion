import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Wind,
  Play,
  Pause,
  RotateCcw,
  ArrowLeft,
  Settings,
} from 'lucide-react-native';

interface BreathingPattern {
  name: string;
  description: string;
  inhale: number;
  hold: number;
  exhale: number;
  color: string;
}

const breathingPatterns: BreathingPattern[] = [
  {
    name: '4-7-8 Relaxing',
    description: 'Perfect for anxiety and sleep preparation',
    inhale: 4,
    hold: 7,
    exhale: 8,
    color: '#3B82F6',
  },
  {
    name: 'Box Breathing',
    description: 'Used by Navy SEALs for focus and calm',
    inhale: 4,
    hold: 4,
    exhale: 4,
    color: '#10B981',
  },
  {
    name: 'Equal Breathing',
    description: 'Simple and effective for beginners',
    inhale: 4,
    hold: 0,
    exhale: 4,
    color: '#F59E0B',
  },
  {
    name: 'Energizing',
    description: 'Quick pattern for alertness and energy',
    inhale: 6,
    hold: 2,
    exhale: 4,
    color: '#EF4444',
  },
];

export default function BreathingScreen() {
  const [selectedPattern, setSelectedPattern] = useState<BreathingPattern>(breathingPatterns[0]);
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [timeRemaining, setTimeRemaining] = useState(selectedPattern.inhale);
  const [cycle, setCycle] = useState(0);
  const [totalCycles, setTotalCycles] = useState(5);

  const scaleAnim = useState(new Animated.Value(1))[0];
  const opacityAnim = useState(new Animated.Value(0.3))[0];

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && cycle < totalCycles) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Move to next phase
            if (currentPhase === 'inhale') {
              if (selectedPattern.hold > 0) {
                setCurrentPhase('hold');
                return selectedPattern.hold;
              } else {
                setCurrentPhase('exhale');
                return selectedPattern.exhale;
              }
            } else if (currentPhase === 'hold') {
              setCurrentPhase('exhale');
              return selectedPattern.exhale;
            } else {
              // Complete cycle
              setCycle((c) => c + 1);
              setCurrentPhase('inhale');
              return selectedPattern.inhale;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, currentPhase, selectedPattern, cycle, totalCycles]);

  useEffect(() => {
    if (cycle >= totalCycles && isActive) {
      setIsActive(false);
      // Celebration animation
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [cycle, totalCycles, isActive]);

  useEffect(() => {
    // Animate breathing circle
    if (isActive) {
      const duration = currentPhase === 'inhale' ? selectedPattern.inhale * 1000 :
                     currentPhase === 'hold' ? selectedPattern.hold * 1000 :
                     selectedPattern.exhale * 1000;

      if (currentPhase === 'inhale') {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.5,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
        ]).start();
      } else if (currentPhase === 'exhale') {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0.3,
            duration,
            useNativeDriver: true,
          }),
        ]).start();
      }
    } else {
      // Reset animations
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [currentPhase, isActive, selectedPattern]);

  const startBreathing = () => {
    setIsActive(true);
    setCycle(0);
    setCurrentPhase('inhale');
    setTimeRemaining(selectedPattern.inhale);
  };

  const pauseBreathing = () => {
    setIsActive(false);
  };

  const resetBreathing = () => {
    setIsActive(false);
    setCycle(0);
    setCurrentPhase('inhale');
    setTimeRemaining(selectedPattern.inhale);
  };

  const getPhaseText = () => {
    switch (currentPhase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
      default:
        return 'Ready';
    }
  };

  const getPhaseInstruction = () => {
    if (!isActive) return 'Select a pattern and tap play to begin';
    
    switch (currentPhase) {
      case 'inhale':
        return 'Slowly breathe in through your nose';
      case 'hold':
        return 'Hold your breath gently';
      case 'exhale':
        return 'Slowly exhale through your mouth';
      default:
        return '';
    }
  };

  const renderPatternSelector = () => (
    <View style={styles.patternSelector}>
      <Text style={styles.sectionTitle}>Choose Your Breathing Pattern</Text>
      <View style={styles.patterns}>
        {breathingPatterns.map((pattern, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.patternCard,
              selectedPattern.name === pattern.name && {
                borderColor: pattern.color,
                borderWidth: 2,
              },
            ]}
            onPress={() => {
              setSelectedPattern(pattern);
              resetBreathing();
            }}
          >
            <View style={[styles.patternColor, { backgroundColor: pattern.color }]} />
            <View style={styles.patternInfo}>
              <Text style={styles.patternName}>{pattern.name}</Text>
              <Text style={styles.patternDescription}>{pattern.description}</Text>
              <Text style={styles.patternTiming}>
                Inhale {pattern.inhale}s
                {pattern.hold > 0 && ` • Hold ${pattern.hold}s`}
                • Exhale {pattern.exhale}s
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderBreathingCircle = () => (
    <View style={styles.breathingContainer}>
      <View style={styles.circleContainer}>
        <Animated.View
          style={[
            styles.breathingCircle,
            {
              backgroundColor: selectedPattern.color,
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        />
        <View style={styles.circleContent}>
          <Text style={[styles.phaseText, { color: selectedPattern.color }]}>
            {getPhaseText()}
          </Text>
          <Text style={styles.timerText}>{timeRemaining}</Text>
          {isActive && (
            <Text style={styles.cycleText}>
              Cycle {cycle + 1} of {totalCycles}
            </Text>
          )}
        </View>
      </View>
      
      <Text style={styles.instructionText}>
        {getPhaseInstruction()}
      </Text>
    </View>
  );

  const renderControls = () => (
    <View style={styles.controls}>
      <TouchableOpacity style={styles.controlButton} onPress={resetBreathing}>
        <RotateCcw size={24} color="#6B7280" />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.playPauseButton}
        onPress={isActive ? pauseBreathing : startBreathing}
      >
        <LinearGradient
          colors={[selectedPattern.color, selectedPattern.color + '80']}
          style={styles.playPauseGradient}
        >
          {isActive ? (
            <Pause size={32} color="#FFFFFF" />
          ) : (
            <Play size={32} color="#FFFFFF" />
          )}
        </LinearGradient>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.controlButton}>
        <Settings size={24} color="#6B7280" />
      </TouchableOpacity>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.settings}>
      <Text style={styles.settingLabel}>Number of cycles:</Text>
      <View style={styles.cycleSelector}>
        {[3, 5, 10].map((count) => (
          <TouchableOpacity
            key={count}
            style={[
              styles.cycleButton,
              totalCycles === count && {
                backgroundColor: selectedPattern.color,
              },
            ]}
            onPress={() => setTotalCycles(count)}
          >
            <Text
              style={[
                styles.cycleButtonText,
                totalCycles === count && styles.cycleButtonTextActive,
              ]}
            >
              {count}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#EBF8FF', '#FFFFFF']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#3B82F6" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Wind size={32} color="#3B82F6" />
            <Text style={styles.headerTitle}>Breathing Exercises</Text>
            <Text style={styles.headerSubtitle}>Calm your mind with guided breathing</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {!isActive && renderPatternSelector()}
        {renderBreathingCircle()}
        {renderControls()}
        {!isActive && renderSettings()}
        
        {cycle >= totalCycles && (
          <View style={styles.completionMessage}>
            <Text style={styles.completionText}>
              🎉 Great job! You completed {totalCycles} breathing cycles.
            </Text>
            <Text style={styles.completionSubtext}>
              How do you feel now? Consider taking a moment to notice any changes in your body and mind.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
  },
  headerInfo: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  patternSelector: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  patterns: {
    gap: 12,
  },
  patternCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  patternColor: {
    width: 8,
    height: 60,
    borderRadius: 4,
    marginRight: 16,
  },
  patternInfo: {
    flex: 1,
  },
  patternName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  patternDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  patternTiming: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'monospace',
  },
  breathingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    position: 'absolute',
  },
  circleContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 200,
    height: 200,
  },
  phaseText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  cycleText: {
    fontSize: 14,
    color: '#6B7280',
  },
  instructionText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  playPauseButton: {
    borderRadius: 40,
    overflow: 'hidden',
  },
  playPauseGradient: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settings: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 12,
  },
  cycleSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  cycleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cycleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  cycleButtonTextActive: {
    color: '#FFFFFF',
  },
  completionMessage: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  completionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10B981',
    textAlign: 'center',
    marginBottom: 12,
  },
  completionSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});