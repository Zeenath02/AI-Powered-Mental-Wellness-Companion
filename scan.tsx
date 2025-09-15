import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Camera, RotateCcw, CircleCheck as CheckCircle, Smile, Frown, Meh, TriangleAlert as AlertTriangle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

interface MoodSurveyQuestion {
  id: string;
  question: string;
  type: 'scale' | 'emoji' | 'yesno';
  options?: string[];
}

const surveyQuestions: MoodSurveyQuestion[] = [
  {
    id: 'energy',
    question: 'How much energy do you have right now?',
    type: 'scale',
  },
  {
    id: 'overwhelmed',
    question: 'Do you feel overwhelmed?',
    type: 'yesno',
  },
  {
    id: 'sleep',
    question: 'How well did you sleep last night?',
    type: 'scale',
  },
  {
    id: 'social',
    question: 'Would you like to talk to someone?',
    type: 'yesno',
  },
];

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<string>('');
  const [showSurvey, setShowSurvey] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, any>>({});
  const [finalMoodScore, setFinalMoodScore] = useState<number>(0);

  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    if (scanComplete && detectedEmotion) {
      setTimeout(() => {
        setShowSurvey(true);
      }, 2000);
    }
  }, [scanComplete, detectedEmotion]);

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Camera size={64} color="#3B82F6" />
          <Text style={styles.permissionTitle}>Camera Access Needed</Text>
          <Text style={styles.permissionText}>
            We need access to your camera to analyze your facial expressions and detect your mood.
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const simulateEmotionDetection = () => {
    const emotions = ['happy', 'sad', 'neutral', 'anxious', 'calm'];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    return randomEmotion;
  };

  const handleScan = async () => {
    setIsScanning(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const emotion = simulateEmotionDetection();
      setDetectedEmotion(emotion);
      setIsScanning(false);
      setScanComplete(true);
    }, 3000);
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const handleSurveyAnswer = (answer: any) => {
    const question = surveyQuestions[currentQuestion];
    setSurveyAnswers(prev => ({ ...prev, [question.id]: answer }));

    if (currentQuestion < surveyQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateFinalMoodScore(answer);
    }
  };

  const calculateFinalMoodScore = async (lastAnswer: any) => {
    // Save last answer
    const finalAnswers = { ...surveyAnswers, [surveyQuestions[currentQuestion].id]: lastAnswer };
    
    // Simple mood score calculation (60% emotion, 40% survey)
    let emotionScore = 5; // Default neutral
    
    switch (detectedEmotion) {
      case 'happy': emotionScore = 2; break;
      case 'calm': emotionScore = 3; break;
      case 'neutral': emotionScore = 5; break;
      case 'sad': emotionScore = 7; break;
      case 'anxious': emotionScore = 8; break;
      case 'angry': emotionScore = 9; break;
    }

    // Calculate survey contribution
    let surveyScore = 5;
    if (finalAnswers.energy <= 3) surveyScore += 1;
    if (finalAnswers.overwhelmed === 'yes') surveyScore += 2;
    if (finalAnswers.sleep <= 4) surveyScore += 1;
    if (finalAnswers.social === 'yes') surveyScore += 1;

    const finalScore = Math.round((emotionScore * 0.6) + (surveyScore * 0.4));
    const clampedScore = Math.max(1, Math.min(10, finalScore));
    
    setFinalMoodScore(clampedScore);
    
    // Save mood data
    await saveMoodData({
      score: clampedScore,
      emotion: detectedEmotion,
      timestamp: Date.now(),
      interventionsUsed: [],
      surveyData: finalAnswers,
    });

    // Check for emergency intervention
    if (clampedScore >= 9) {
      Alert.alert(
        'High Stress Detected',
        'Your stress levels seem very high. Would you like immediate support?',
        [
          { text: 'I\'m OK', style: 'cancel' },
          { text: 'Get Help', onPress: handleEmergencySupport },
        ]
      );
    }
  };

  const saveMoodData = async (moodData: any) => {
    try {
      const existingData = await AsyncStorage.getItem('moodHistory');
      const moodHistory = existingData ? JSON.parse(existingData) : [];
      
      moodHistory.unshift(moodData);
      
      // Keep only last 100 entries
      if (moodHistory.length > 100) {
        moodHistory.splice(100);
      }
      
      await AsyncStorage.setItem('moodHistory', JSON.stringify(moodHistory));
    } catch (error) {
      console.error('Error saving mood data:', error);
    }
  };

  const handleEmergencySupport = () => {
    Alert.alert(
      'Emergency Support',
      'Connecting you with immediate help resources.',
      [{ text: 'OK' }]
    );
  };

  const renderSurveyQuestion = () => {
    const question = surveyQuestions[currentQuestion];
    
    return (
      <View style={styles.surveyContainer}>
        <View style={styles.surveyProgress}>
          <Text style={styles.surveyProgressText}>
            Question {currentQuestion + 1} of {surveyQuestions.length}
          </Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${((currentQuestion + 1) / surveyQuestions.length) * 100}%` }
              ]} 
            />
          </View>
        </View>

        <Text style={styles.surveyQuestion}>{question.question}</Text>

        {question.type === 'scale' && (
          <View style={styles.scaleContainer}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
              <TouchableOpacity
                key={value}
                style={styles.scaleButton}
                onPress={() => handleSurveyAnswer(value)}
              >
                <Text style={styles.scaleButtonText}>{value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {question.type === 'yesno' && (
          <View style={styles.yesNoContainer}>
            <TouchableOpacity
              style={[styles.yesNoButton, { backgroundColor: '#10B981' }]}
              onPress={() => handleSurveyAnswer('yes')}
            >
              <Text style={styles.yesNoButtonText}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.yesNoButton, { backgroundColor: '#EF4444' }]}
              onPress={() => handleSurveyAnswer('no')}
            >
              <Text style={styles.yesNoButtonText}>No</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderResults = () => {
    const getMoodColor = (score: number) => {
      if (score <= 3) return '#10B981';
      if (score <= 6) return '#F59E0B';
      if (score <= 8) return '#F97316';
      return '#EF4444';
    };

    const getMoodMessage = (score: number) => {
      if (score <= 3) return 'You seem to be doing well!';
      if (score <= 6) return 'You might benefit from some relaxation.';
      if (score <= 8) return 'Your stress levels are elevated.';
      return 'Your stress levels are very high. Consider getting support.';
    };

    return (
      <View style={styles.resultsContainer}>
        <CheckCircle size={64} color="#10B981" />
        <Text style={styles.resultsTitle}>Scan Complete!</Text>
        
        <View style={styles.moodResult}>
          <Text style={styles.detectedEmotion}>
            Detected: {detectedEmotion.charAt(0).toUpperCase() + detectedEmotion.slice(1)}
          </Text>
          <View style={[styles.scoreCircle, { borderColor: getMoodColor(finalMoodScore) }]}>
            <Text style={[styles.scoreText, { color: getMoodColor(finalMoodScore) }]}>
              {finalMoodScore}/10
            </Text>
          </View>
        </View>

        <Text style={styles.moodMessage}>{getMoodMessage(finalMoodScore)}</Text>

        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => router.push('/(tabs)/')}
        >
          <LinearGradient
            colors={['#3B82F6', '#1D4ED8']}
            style={styles.doneButtonGradient}
          >
            <Text style={styles.doneButtonText}>View Recommendations</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.retakeButton}
          onPress={() => {
            setScanComplete(false);
            setShowSurvey(false);
            setCurrentQuestion(0);
            setSurveyAnswers({});
            setDetectedEmotion('');
            setFinalMoodScore(0);
          }}
        >
          <Text style={styles.retakeButtonText}>Retake Scan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (finalMoodScore > 0) {
    return (
      <View style={styles.container}>
        {renderResults()}
      </View>
    );
  }

  if (showSurvey) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {renderSurveyQuestion()}
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.overlay}>
            {!scanComplete && (
              <>
                <View style={styles.scanFrame} />
                <Text style={styles.instructionText}>
                  Position your face in the frame
                </Text>
              </>
            )}

            {scanComplete && (
              <View style={styles.scanCompleteOverlay}>
                <CheckCircle size={64} color="#10B981" />
                <Text style={styles.scanCompleteText}>
                  Emotion Detected: {detectedEmotion.charAt(0).toUpperCase() + detectedEmotion.slice(1)}
                </Text>
              </View>
            )}

            {isScanning && (
              <View style={styles.scanningOverlay}>
                <View style={styles.scanningIndicator} />
                <Text style={styles.scanningText}>Analyzing your mood...</Text>
              </View>
            )}
          </View>
        </CameraView>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.flipButton} onPress={toggleCameraFacing}>
          <RotateCcw size={24} color="#3B82F6" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanButtonDisabled]}
          onPress={handleScan}
          disabled={isScanning || scanComplete}
        >
          <LinearGradient
            colors={isScanning ? ['#9CA3AF', '#6B7280'] : ['#3B82F6', '#1D4ED8']}
            style={styles.scanButtonGradient}
          >
            <Camera size={24} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>
              {isScanning ? 'Scanning...' : scanComplete ? 'Complete' : 'Start Scan'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  message: {
    textAlign: 'center',
    fontSize: 16,
    color: '#FFFFFF',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  permissionButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#3B82F6',
    borderRadius: 125,
    backgroundColor: 'transparent',
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 32,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  scanCompleteOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 40,
    borderRadius: 20,
  },
  scanCompleteText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  scanningOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 40,
    borderRadius: 20,
  },
  scanningIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#3B82F6',
    borderTopColor: 'transparent',
  },
  scanningText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
  },
  flipButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButton: {
    flex: 1,
    marginLeft: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  scanButtonDisabled: {
    opacity: 0.7,
  },
  scanButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  surveyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  surveyProgress: {
    width: '100%',
    marginBottom: 32,
  },
  surveyProgressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  surveyQuestion: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 28,
  },
  scaleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  scaleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  scaleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  yesNoContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  yesNoButton: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  yesNoButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
  },
  resultsTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
    marginBottom: 32,
  },
  moodResult: {
    alignItems: 'center',
    marginBottom: 24,
  },
  detectedEmotion: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  scoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  moodMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  doneButton: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  doneButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  retakeButton: {
    paddingVertical: 12,
  },
  retakeButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '500',
  },
});