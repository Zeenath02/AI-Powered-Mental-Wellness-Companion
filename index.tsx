import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Heart,
  Brain,
  Shield,
  Smartphone,
  ArrowRight,
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Mood Detection',
      description: 'Advanced facial recognition analyzes your emotions in real-time',
      color: '#3B82F6',
    },
    {
      icon: Heart,
      title: 'Personalized Interventions',
      description: 'Get customized music, journaling, and breathing exercises',
      color: '#EF4444',
    },
    {
      icon: Shield,
      title: 'Privacy-First Design',
      description: 'Your data stays on your device. No facial images are ever stored.',
      color: '#10B981',
    },
    {
      icon: Smartphone,
      title: 'Works Offline',
      description: 'Access core features even without an internet connection',
      color: '#F59E0B',
    },
  ];

  const handleGetStarted = () => {
    router.push('/onboarding/personal-info');
  };

  const handleSignIn = () => {
    // In a real app, this would navigate to sign in
    router.push('/(tabs)/');
  };

  const renderFeature = (feature: any, index: number) => (
    <View key={index} style={styles.featureCard}>
      <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
        <feature.icon size={32} color={feature.color} />
      </View>
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{feature.title}</Text>
        <Text style={styles.featureDescription}>{feature.description}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#3B82F6', '#1D4ED8']}
        style={styles.hero}
      >
        <View style={styles.heroContent}>
          <View style={styles.logo}>
            <Heart size={48} color="#FFFFFF" />
          </View>
          <Text style={styles.appTitle}>MindfulMe</Text>
          <Text style={styles.tagline}>
            Your AI-powered companion for mental wellness and emotional awareness
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>How MindfulMe Helps You</Text>
        
        <View style={styles.features}>
          {features.map(renderFeature)}
        </View>

        <View style={styles.benefits}>
          <Text style={styles.benefitsTitle}>What makes us different?</Text>
          <View style={styles.benefitsList}>
            <Text style={styles.benefitItem}>
              ✨ Real-time emotion detection using advanced AI
            </Text>
            <Text style={styles.benefitItem}>
              🎯 Personalized recommendations based on your mood patterns
            </Text>
            <Text style={styles.benefitItem}>
              🔒 Complete privacy - your facial data never leaves your device
            </Text>
            <Text style={styles.benefitItem}>
              🚨 Emergency support system for high-stress situations
            </Text>
            <Text style={styles.benefitItem}>
              📊 Detailed analytics to track your emotional journey
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleGetStarted}>
            <LinearGradient
              colors={['#3B82F6', '#1D4ED8']}
              style={styles.primaryButtonGradient}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
              <ArrowRight size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleSignIn}>
            <Text style={styles.secondaryButtonText}>I already have an account</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.privacy}>
          <Text style={styles.privacyText}>
            By continuing, you agree to our Terms of Service and Privacy Policy. 
            We prioritize your privacy and emotional wellbeing above all else.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  heroContent: {
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  tagline: {
    fontSize: 18,
    color: '#DBEAFE',
    textAlign: 'center',
    lineHeight: 26,
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  features: {
    gap: 20,
    marginBottom: 32,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
  },
  featureIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  benefits: {
    backgroundColor: '#EBF8FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  benefitsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  actions: {
    gap: 16,
    marginBottom: 24,
  },
  primaryButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 8,
  },
  secondaryButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3B82F6',
  },
  privacy: {
    alignItems: 'center',
  },
  privacyText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
});