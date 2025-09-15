import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  ArrowLeft,
  Heart,
} from 'lucide-react-native';

interface Track {
  id: string;
  title: string;
  artist: string;
  mood: string;
  duration: string;
  url: string; // In a real app, this would be actual audio URLs
}

const moodPlaylists = {
  calm: [
    { id: '1', title: 'Ocean Waves', artist: 'Nature Sounds', mood: 'calm', duration: '3:45', url: '' },
    { id: '2', title: 'Peaceful Piano', artist: 'Relaxation Music', mood: 'calm', duration: '4:20', url: '' },
    { id: '3', title: 'Forest Ambience', artist: 'Nature Sounds', mood: 'calm', duration: '5:15', url: '' },
  ],
  energetic: [
    { id: '4', title: 'Uplifting Vibes', artist: 'Positive Music', mood: 'energetic', duration: '3:30', url: '' },
    { id: '5', title: 'Morning Motivation', artist: 'Feel Good Tracks', mood: 'energetic', duration: '4:10', url: '' },
    { id: '6', title: 'Happy Days', artist: 'Sunshine Sounds', mood: 'energetic', duration: '3:55', url: '' },
  ],
  focus: [
    { id: '7', title: 'Deep Focus', artist: 'Concentration Aid', mood: 'focus', duration: '6:00', url: '' },
    { id: '8', title: 'Study Flow', artist: 'Ambient Focus', mood: 'focus', duration: '5:30', url: '' },
    { id: '9', title: 'Productive Mind', artist: 'Work Music', mood: 'focus', duration: '4:45', url: '' },
  ],
};

export default function MusicScreen() {
  const [selectedMood, setSelectedMood] = useState<'calm' | 'energetic' | 'focus'>('calm');
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
      // In a real app, you would start audio playback here
      Alert.alert('Playing', `Now playing: ${track.title} by ${track.artist}`);
    }
  };

  const renderTrack = ({ item }: { item: Track }) => (
    <TouchableOpacity
      style={[
        styles.trackCard,
        currentTrack?.id === item.id && styles.currentTrackCard,
      ]}
      onPress={() => handlePlayTrack(item)}
    >
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle}>{item.title}</Text>
        <Text style={styles.trackArtist}>{item.artist}</Text>
        <Text style={styles.trackDuration}>{item.duration}</Text>
      </View>
      <TouchableOpacity style={styles.playButton}>
        {currentTrack?.id === item.id && isPlaying ? (
          <Pause size={24} color="#FFFFFF" />
        ) : (
          <Play size={24} color="#FFFFFF" />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderMoodSelector = () => (
    <View style={styles.moodSelector}>
      <Text style={styles.sectionTitle}>Choose Your Mood</Text>
      <View style={styles.moodButtons}>
        {[
          { key: 'calm', label: 'Calm & Relaxed', color: '#10B981', emoji: '🧘' },
          { key: 'energetic', label: 'Upbeat & Happy', color: '#F59E0B', emoji: '🌟' },
          { key: 'focus', label: 'Focus & Study', color: '#3B82F6', emoji: '🎯' },
        ].map((mood) => (
          <TouchableOpacity
            key={mood.key}
            style={[
              styles.moodButton,
              selectedMood === mood.key && { backgroundColor: mood.color },
            ]}
            onPress={() => setSelectedMood(mood.key as any)}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text
              style={[
                styles.moodButtonText,
                selectedMood === mood.key && styles.moodButtonTextActive,
              ]}
            >
              {mood.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPlayer = () => {
    if (!currentTrack) return null;

    return (
      <View style={styles.player}>
        <View style={styles.playerInfo}>
          <Text style={styles.playerTitle}>{currentTrack.title}</Text>
          <Text style={styles.playerArtist}>{currentTrack.artist}</Text>
        </View>
        
        <View style={styles.playerControls}>
          <TouchableOpacity style={styles.controlButton}>
            <SkipBack size={24} color="#6B7280" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.playPauseButton}
            onPress={() => setIsPlaying(!isPlaying)}
          >
            <LinearGradient
              colors={['#3B82F6', '#1D4ED8']}
              style={styles.playPauseGradient}
            >
              {isPlaying ? (
                <Pause size={24} color="#FFFFFF" />
              ) : (
                <Play size={24} color="#FFFFFF" />
              )}
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.controlButton}>
            <SkipForward size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.progressBar}>
          <View style={styles.progress} />
        </View>
      </View>
    );
  };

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
            <Music size={32} color="#3B82F6" />
            <Text style={styles.headerTitle}>Calming Music</Text>
            <Text style={styles.headerSubtitle}>Find your perfect mood soundtrack</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {renderMoodSelector()}
        
        <View style={styles.playlist}>
          <View style={styles.playlistHeader}>
            <Text style={styles.playlistTitle}>
              {selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)} Playlist
            </Text>
            <TouchableOpacity style={styles.favoriteButton}>
              <Heart size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={moodPlaylists[selectedMood]}
            renderItem={renderTrack}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.trackList}
          />
        </View>
      </View>

      {renderPlayer()}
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
  moodSelector: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  moodButtons: {
    gap: 12,
  },
  moodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  moodButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  moodButtonTextActive: {
    color: '#FFFFFF',
  },
  playlist: {
    flex: 1,
  },
  playlistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  playlistTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  favoriteButton: {
    padding: 8,
  },
  trackList: {
    flex: 1,
  },
  trackCard: {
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
  currentTrackCard: {
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  trackDuration: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  player: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  playerInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  playerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  playerArtist: {
    fontSize: 14,
    color: '#6B7280',
  },
  playerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  controlButton: {
    padding: 12,
    marginHorizontal: 16,
  },
  playPauseButton: {
    borderRadius: 32,
    overflow: 'hidden',
  },
  playPauseGradient: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  progress: {
    height: '100%',
    width: '30%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
});