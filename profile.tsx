import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Settings, Shield, Bell, Heart, Phone, Trash2, CreditCard as Edit3, Save, X } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  name: string;
  age: string;
  phone: string;
  emergencyContacts: EmergencyContact[];
  notifications: boolean;
  dataSharing: boolean;
  language: string;
}

interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData>({
    name: '',
    age: '',
    phone: '',
    emergencyContacts: [],
    notifications: true,
    dataSharing: false,
    language: 'English',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingData, setEditingData] = useState<UserData>(userData);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const storedData = await AsyncStorage.getItem('userData');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        setUserData(parsed);
        setEditingData(parsed);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const saveUserData = async () => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(editingData));
      setUserData(editingData);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error saving user data:', error);
      Alert.alert('Error', 'Failed to save profile changes.');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert('Account Deleted', 'Your account has been deleted.');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete account.');
            }
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const moodHistory = await AsyncStorage.getItem('moodHistory');
      const userData = await AsyncStorage.getItem('userData');
      
      const exportData = {
        userData: userData ? JSON.parse(userData) : null,
        moodHistory: moodHistory ? JSON.parse(moodHistory) : [],
        exportDate: new Date().toISOString(),
      };

      Alert.alert(
        'Export Data',
        `Your data has been prepared for export. Total mood entries: ${exportData.moodHistory.length}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  const addEmergencyContact = () => {
    const newContact: EmergencyContact = {
      name: '',
      phone: '',
      relationship: '',
    };
    setEditingData({
      ...editingData,
      emergencyContacts: [...editingData.emergencyContacts, newContact],
    });
  };

  const updateEmergencyContact = (index: number, field: keyof EmergencyContact, value: string) => {
    const updatedContacts = [...editingData.emergencyContacts];
    updatedContacts[index] = { ...updatedContacts[index], [field]: value };
    setEditingData({
      ...editingData,
      emergencyContacts: updatedContacts,
    });
  };

  const removeEmergencyContact = (index: number) => {
    const updatedContacts = editingData.emergencyContacts.filter((_, i) => i !== index);
    setEditingData({
      ...editingData,
      emergencyContacts: updatedContacts,
    });
  };

  const renderPersonalInfo = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <User size={24} color="#3B82F6" />
        <Text style={styles.cardTitle}>Personal Information</Text>
        {!isEditing ? (
          <TouchableOpacity onPress={() => setIsEditing(true)}>
            <Edit3 size={20} color="#6B7280" />
          </TouchableOpacity>
        ) : (
          <View style={styles.editActions}>
            <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.actionButton}>
              <X size={20} color="#EF4444" />
            </TouchableOpacity>
            <TouchableOpacity onPress={saveUserData} style={styles.actionButton}>
              <Save size={20} color="#10B981" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Name</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={editingData.name}
              onChangeText={(text) => setEditingData({ ...editingData, name: text })}
              placeholder="Enter your name"
            />
          ) : (
            <Text style={styles.infoValue}>{userData.name || 'Not set'}</Text>
          )}
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Age</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={editingData.age}
              onChangeText={(text) => setEditingData({ ...editingData, age: text })}
              placeholder="Enter your age"
              keyboardType="numeric"
            />
          ) : (
            <Text style={styles.infoValue}>{userData.age || 'Not set'}</Text>
          )}
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Phone</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={editingData.phone}
              onChangeText={(text) => setEditingData({ ...editingData, phone: text })}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
          ) : (
            <Text style={styles.infoValue}>{userData.phone || 'Not set'}</Text>
          )}
        </View>
      </View>
    </View>
  );

  const renderEmergencyContacts = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Phone size={24} color="#EF4444" />
        <Text style={styles.cardTitle}>Emergency Contacts</Text>
        {isEditing && (
          <TouchableOpacity onPress={addEmergencyContact}>
            <Text style={styles.addButton}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      {editingData.emergencyContacts.length === 0 ? (
        <Text style={styles.emptyText}>
          {isEditing ? 'Tap Add to create an emergency contact' : 'No emergency contacts set'}
        </Text>
      ) : (
        editingData.emergencyContacts.map((contact, index) => (
          <View key={index} style={styles.contactCard}>
            {isEditing ? (
              <>
                <TextInput
                  style={styles.contactInput}
                  value={contact.name}
                  onChangeText={(text) => updateEmergencyContact(index, 'name', text)}
                  placeholder="Contact name"
                />
                <TextInput
                  style={styles.contactInput}
                  value={contact.phone}
                  onChangeText={(text) => updateEmergencyContact(index, 'phone', text)}
                  placeholder="Phone number"
                  keyboardType="phone-pad"
                />
                <TextInput
                  style={styles.contactInput}
                  value={contact.relationship}
                  onChangeText={(text) => updateEmergencyContact(index, 'relationship', text)}
                  placeholder="Relationship (e.g., Parent, Friend)"
                />
                <TouchableOpacity
                  onPress={() => removeEmergencyContact(index)}
                  style={styles.removeButton}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactDetails}>{contact.phone}</Text>
                <Text style={styles.contactRelationship}>{contact.relationship}</Text>
              </View>
            )}
          </View>
        ))
      )}
    </View>
  );

  const renderSettings = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Settings size={24} color="#6B7280" />
        <Text style={styles.cardTitle}>Settings</Text>
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Bell size={20} color="#F59E0B" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Notifications</Text>
            <Text style={styles.settingDescription}>
              Receive reminders and mood check alerts
            </Text>
          </View>
        </View>
        <Switch
          value={editingData.notifications}
          onValueChange={(value) => setEditingData({ ...editingData, notifications: value })}
          trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
          thumbColor={editingData.notifications ? '#FFFFFF' : '#9CA3AF'}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Shield size={20} color="#10B981" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Data Sharing</Text>
            <Text style={styles.settingDescription}>
              Share anonymized data for research
            </Text>
          </View>
        </View>
        <Switch
          value={editingData.dataSharing}
          onValueChange={(value) => setEditingData({ ...editingData, dataSharing: value })}
          trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
          thumbColor={editingData.dataSharing ? '#FFFFFF' : '#9CA3AF'}
        />
      </View>
    </View>
  );

  const renderDataAndPrivacy = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Shield size={24} color="#10B981" />
        <Text style={styles.cardTitle}>Data & Privacy</Text>
      </View>

      <TouchableOpacity style={styles.actionItem} onPress={handleExportData}>
        <Heart size={20} color="#3B82F6" />
        <Text style={styles.actionText}>Export My Data</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionItem} onPress={handleDeleteAccount}>
        <Trash2 size={20} color="#EF4444" />
        <Text style={[styles.actionText, { color: '#EF4444' }]}>Delete Account</Text>
      </TouchableOpacity>

      <View style={styles.privacyNote}>
        <Text style={styles.privacyText}>
          Your mood data is stored locally on your device. Facial images are never saved - only emotion analysis results are kept for your personal tracking.
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#EBF8FF', '#FFFFFF']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.profileAvatar}>
            <User size={32} color="#3B82F6" />
          </View>
          <Text style={styles.profileName}>{userData.name || 'User'}</Text>
          <Text style={styles.profileSubtitle}>Your mental wellness companion</Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {renderPersonalInfo()}
        {renderEmergencyContacts()}
        {renderSettings()}
        {renderDataAndPrivacy()}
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
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 12,
    flex: 1,
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  addButton: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '500',
  },
  infoGrid: {
    gap: 16,
  },
  infoItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1F2937',
  },
  input: {
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  contactCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  contactInput: {
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 8,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  contactDetails: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  contactRelationship: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 1,
  },
  removeButton: {
    alignSelf: 'flex-start',
    padding: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  settingDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginLeft: 12,
  },
  privacyNote: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  privacyText: {
    fontSize: 14,
    color: '#047857',
    lineHeight: 20,
  },
});