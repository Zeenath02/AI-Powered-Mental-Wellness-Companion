import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TrendingUp, Calendar, ChartBar as BarChart3, Clock, Target, Award } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

interface MoodData {
  score: number;
  emotion: string;
  timestamp: number;
  interventionsUsed: string[];
}

interface WeeklyData {
  day: string;
  score: number;
  emotion: string;
}

export default function AnalyticsScreen() {
  const [moodHistory, setMoodHistory] = useState<MoodData[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [averageScore, setAverageScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mostCommonEmotion, setMostCommonEmotion] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  useEffect(() => {
    if (moodHistory.length > 0) {
      calculateWeeklyData();
      calculateStats();
    }
  }, [moodHistory, selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      const moodsData = await AsyncStorage.getItem('moodHistory');
      if (moodsData) {
        const moods: MoodData[] = JSON.parse(moodsData);
        setMoodHistory(moods);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
    }
  };

  const calculateWeeklyData = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weeklyMoods = moodHistory.filter(mood => 
      new Date(mood.timestamp) >= weekAgo
    );

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekData: WeeklyData[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayMoods = weeklyMoods.filter(mood => {
        const moodDate = new Date(mood.timestamp);
        return moodDate.toDateString() === date.toDateString();
      });

      if (dayMoods.length > 0) {
        const avgScore = dayMoods.reduce((sum, mood) => sum + mood.score, 0) / dayMoods.length;
        const mostFrequentEmotion = getMostFrequentEmotion(dayMoods.map(m => m.emotion));
        
        weekData.push({
          day: daysOfWeek[date.getDay()],
          score: Math.round(avgScore),
          emotion: mostFrequentEmotion,
        });
      } else {
        weekData.push({
          day: daysOfWeek[date.getDay()],
          score: 0,
          emotion: '',
        });
      }
    }

    setWeeklyData(weekData);
  };

  const calculateStats = () => {
    if (moodHistory.length === 0) return;

    // Calculate average score
    const totalScore = moodHistory.reduce((sum, mood) => sum + mood.score, 0);
    setAverageScore(Math.round(totalScore / moodHistory.length));

    // Calculate most common emotion
    const emotions = moodHistory.map(mood => mood.emotion);
    setMostCommonEmotion(getMostFrequentEmotion(emotions));

    // Calculate good mood streak
    let currentStreak = 0;
    for (const mood of moodHistory) {
      if (mood.score <= 5) {
        currentStreak++;
      } else {
        break;
      }
    }
    setStreak(currentStreak);
  };

  const getMostFrequentEmotion = (emotions: string[]) => {
    const emotionCounts: Record<string, number> = {};
    emotions.forEach(emotion => {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });
    
    return Object.entries(emotionCounts).reduce((a, b) => 
      emotionCounts[a[0]] > emotionCounts[b[0]] ? a : b
    )[0] || '';
  };

  const getMoodColor = (score: number) => {
    if (score <= 3) return '#10B981'; // Green
    if (score <= 6) return '#F59E0B'; // Yellow
    if (score <= 8) return '#F97316'; // Orange
    return '#EF4444'; // Red
  };

  const getMoodEmoji = (emotion: string) => {
    switch (emotion) {
      case 'happy': return '😊';
      case 'sad': return '😔';
      case 'angry': return '😠';
      case 'anxious': return '😰';
      case 'calm': return '😌';
      default: return '😐';
    }
  };

  const renderBarChart = () => {
    const maxScore = Math.max(...weeklyData.map(d => d.score), 10);
    
    return (
      <View style={styles.chartContainer}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Weekly Mood Trends</Text>
          <View style={styles.periodSelector}>
            {(['week', 'month', 'year'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.periodButtonActive
                ]}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive
                ]}>
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.chart}>
          <View style={styles.yAxis}>
            <Text style={styles.yAxisLabel}>10</Text>
            <Text style={styles.yAxisLabel}>5</Text>
            <Text style={styles.yAxisLabel}>0</Text>
          </View>
          
          <View style={styles.bars}>
            {weeklyData.map((data, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: (data.score / maxScore) * 120,
                        backgroundColor: data.score > 0 ? getMoodColor(data.score) : '#E5E7EB',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{data.day}</Text>
                {data.emotion && (
                  <Text style={styles.barEmoji}>{getMoodEmoji(data.emotion)}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const renderStatsCards = () => {
    return (
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#EBF8FF' }]}>
          <TrendingUp size={32} color="#3B82F6" />
          <Text style={styles.statValue}>{averageScore}/10</Text>
          <Text style={styles.statLabel}>Average Mood</Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
          <Award size={32} color="#10B981" />
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Good Days Streak</Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Target size={32} color="#F59E0B" />
          <Text style={styles.statValue}>{getMoodEmoji(mostCommonEmotion)}</Text>
          <Text style={styles.statLabel}>Most Common</Text>
        </View>
      </View>
    );
  };

  const renderInsights = () => {
    const insights = [];
    
    if (averageScore <= 4) {
      insights.push({
        icon: '🎉',
        title: 'Great Progress!',
        description: 'Your average mood score is excellent. Keep up the good work!',
        color: '#10B981',
      });
    } else if (averageScore >= 7) {
      insights.push({
        icon: '💙',
        title: 'Focus on Self-Care',
        description: 'Your stress levels have been elevated. Consider using more calming interventions.',
        color: '#3B82F6',
      });
    }

    if (streak >= 7) {
      insights.push({
        icon: '🏆',
        title: 'Streak Master!',
        description: `You've had ${streak} consecutive good days. Amazing consistency!`,
        color: '#F59E0B',
      });
    }

    if (mostCommonEmotion === 'anxious') {
      insights.push({
        icon: '🧘',
        title: 'Anxiety Support',
        description: 'Anxiety appears frequently. Try breathing exercises more often.',
        color: '#6366F1',
      });
    }

    return (
      <View style={styles.insightsContainer}>
        <Text style={styles.sectionTitle}>Insights & Recommendations</Text>
        {insights.length > 0 ? (
          insights.map((insight, index) => (
            <View key={index} style={styles.insightCard}>
              <View style={styles.insightIcon}>
                <Text style={styles.insightEmoji}>{insight.icon}</Text>
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: insight.color }]}>
                  {insight.title}
                </Text>
                <Text style={styles.insightDescription}>
                  {insight.description}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.insightCard}>
            <Text style={styles.insightDescription}>
              Keep tracking your mood to unlock personalized insights and recommendations!
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#EBF8FF', '#FFFFFF']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <BarChart3 size={32} color="#3B82F6" />
          <Text style={styles.headerTitle}>Your Mood Analytics</Text>
          <Text style={styles.headerSubtitle}>
            Track patterns and celebrate progress
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {renderStatsCards()}
        {renderBarChart()}
        {renderInsights()}
        
        <View style={styles.recentActivity}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {moodHistory.slice(0, 5).map((mood, index) => (
            <View key={index} style={styles.activityItem}>
              <Text style={styles.activityEmoji}>
                {getMoodEmoji(mood.emotion)}
              </Text>
              <View style={styles.activityDetails}>
                <Text style={styles.activityEmotion}>
                  {mood.emotion.charAt(0).toUpperCase() + mood.emotion.slice(1)}
                </Text>
                <Text style={styles.activityTime}>
                  {new Date(mood.timestamp).toLocaleDateString()} at{' '}
                  {new Date(mood.timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Text>
              </View>
              <View style={[
                styles.activityScore, 
                { backgroundColor: getMoodColor(mood.score) }
              ]}>
                <Text style={styles.activityScoreText}>{mood.score}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  content: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 2,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: '#3B82F6',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  chart: {
    flexDirection: 'row',
    height: 150,
  },
  yAxis: {
    justifyContent: 'space-between',
    marginRight: 12,
    height: 120,
  },
  yAxisLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 20,
    borderRadius: 10,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
  },
  barEmoji: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  insightsContainer: {
    marginBottom: 24,
  },
  insightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  insightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  insightEmoji: {
    fontSize: 24,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  recentActivity: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  activityDetails: {
    flex: 1,
  },
  activityEmotion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  activityTime: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  activityScore: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityScoreText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});