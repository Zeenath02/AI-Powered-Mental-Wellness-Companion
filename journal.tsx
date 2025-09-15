import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  BookOpen,
  Send,
  ArrowLeft,
  Bot,
  User,
  Lightbulb,
  Heart,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface JournalEntry {
  id: string;
  timestamp: number;
  userMessage: string;
  aiResponse: string;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: number;
}

export default function JournalScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    loadJournalHistory();
    // Start with a greeting
    addAIMessage("Hello! I'm your AI journaling companion. How are you feeling today? Share whatever is on your mind - I'm here to listen and provide gentle guidance.");
  }, []);

  const loadJournalHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('journalHistory');
      if (historyData) {
        const history: JournalEntry[] = JSON.parse(historyData);
        const convertedMessages: Message[] = [];
        
        history.slice(-5).forEach((entry) => {
          convertedMessages.push({
            id: `user-${entry.id}`,
            text: entry.userMessage,
            isUser: true,
            timestamp: entry.timestamp,
          });
          convertedMessages.push({
            id: `ai-${entry.id}`,
            text: entry.aiResponse,
            isUser: false,
            timestamp: entry.timestamp + 1,
          });
        });
        
        setMessages(convertedMessages);
      }
    } catch (error) {
      console.error('Error loading journal history:', error);
    }
  };

  const saveJournalEntry = async (userMessage: string, aiResponse: string) => {
    try {
      const historyData = await AsyncStorage.getItem('journalHistory');
      const history: JournalEntry[] = historyData ? JSON.parse(historyData) : [];
      
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        userMessage,
        aiResponse,
      };
      
      history.unshift(newEntry);
      
      // Keep only last 50 entries
      if (history.length > 50) {
        history.splice(50);
      }
      
      await AsyncStorage.setItem('journalHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving journal entry:', error);
    }
  };

  const generateAIResponse = (userInput: string): string => {
    // Simple AI response simulation - in a real app, this would call an AI service
    const input = userInput.toLowerCase();
    
    if (input.includes('sad') || input.includes('depressed') || input.includes('down')) {
      return "I hear that you're feeling sad right now, and that's completely valid. Sadness is a natural emotion, and it's okay to sit with these feelings. Sometimes when we're sad, it helps to remember that this feeling is temporary. What's one small thing that usually brings you a bit of comfort?";
    }
    
    if (input.includes('anxious') || input.includes('worried') || input.includes('nervous')) {
      return "Anxiety can feel overwhelming, but you're not alone in this. It sounds like you're dealing with some worrying thoughts. One technique that might help is the 5-4-3-2-1 grounding method: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. This can help bring you back to the present moment. What's causing you to feel most anxious right now?";
    }
    
    if (input.includes('angry') || input.includes('frustrated') || input.includes('mad')) {
      return "It sounds like you're experiencing some strong emotions right now. Anger often comes from feeling unheard or when our boundaries are crossed. It's important to acknowledge these feelings rather than suppress them. Taking deep breaths or physical movement can sometimes help process anger in a healthy way. What situation is making you feel this way?";
    }
    
    if (input.includes('stress') || input.includes('overwhelmed') || input.includes('pressure')) {
      return "Feeling overwhelmed is your mind's way of telling you that you're taking on a lot right now. It's important to be gentle with yourself during stressful times. Sometimes breaking things down into smaller, manageable pieces can help. What's the biggest source of stress for you today, and is there one small step you could take to address it?";
    }
    
    if (input.includes('happy') || input.includes('good') || input.includes('great')) {
      return "I'm so glad to hear you're feeling positive today! It's wonderful when we can recognize and appreciate these good moments. Happiness often comes from connection, accomplishment, or simply being present. What's contributing to your good mood today?";
    }
    
    if (input.includes('tired') || input.includes('exhausted') || input.includes('sleepy')) {
      return "Feeling tired can affect everything - our emotions, our thinking, and our ability to cope with daily challenges. Rest is not just physical; sometimes we need emotional or mental rest too. Are you getting enough sleep, or is this tiredness coming from something deeper, like emotional exhaustion?";
    }
    
    // Default responses for general journaling
    const defaultResponses = [
      "Thank you for sharing that with me. It takes courage to express your thoughts and feelings. What you're experiencing is valid, and I'm here to support you through this. How do you think writing about this makes you feel?",
      
      "I appreciate you opening up about your thoughts. Sometimes just putting our feelings into words can be incredibly healing. What stands out to you most about what you've just shared?",
      
      "It's meaningful that you're taking the time to reflect and journal. Self-awareness is such an important part of emotional wellbeing. Is there anything specific you'd like to explore further about what you've shared?",
      
      "Your willingness to examine your thoughts and feelings shows real emotional intelligence. Remember that all emotions are temporary and valid. What would you tell a friend who was experiencing something similar?",
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const addMessage = (text: string, isUser: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const addAIMessage = (text: string) => {
    addMessage(text, false);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userMessage = inputText.trim();
    addMessage(userMessage, true);
    setInputText('');
    setIsTyping(true);
    
    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = generateAIResponse(userMessage);
      addAIMessage(aiResponse);
      setIsTyping(false);
      
      // Save the conversation
      saveJournalEntry(userMessage, aiResponse);
    }, 1500 + Math.random() * 1000); // 1.5-2.5 seconds
  };

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}
    >
      <View style={styles.messageHeader}>
        <View style={[
          styles.avatar,
          message.isUser ? styles.userAvatar : styles.aiAvatar,
        ]}>
          {message.isUser ? (
            <User size={16} color="#FFFFFF" />
          ) : (
            <Bot size={16} color="#FFFFFF" />
          )}
        </View>
        <Text style={styles.messageSender}>
          {message.isUser ? 'You' : 'AI Companion'}
        </Text>
        <Text style={styles.messageTime}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
      <View style={[
        styles.messageBubble,
        message.isUser ? styles.userMessage : styles.aiMessage,
      ]}>
        <Text style={[
          styles.messageText,
          message.isUser ? styles.userMessageText : styles.aiMessageText,
        ]}>
          {message.text}
        </Text>
      </View>
    </View>
  );

  const renderTypingIndicator = () => (
    <View style={[styles.messageContainer, styles.aiMessageContainer]}>
      <View style={styles.messageHeader}>
        <View style={[styles.avatar, styles.aiAvatar]}>
          <Bot size={16} color="#FFFFFF" />
        </View>
        <Text style={styles.messageSender}>AI Companion</Text>
      </View>
      <View style={[styles.messageBubble, styles.aiMessage]}>
        <View style={styles.typingIndicator}>
          <View style={styles.typingDot} />
          <View style={styles.typingDot} />
          <View style={styles.typingDot} />
        </View>
      </View>
    </View>
  );

  const renderJournalingPrompts = () => (
    <View style={styles.promptsContainer}>
      <View style={styles.promptsHeader}>
        <Lightbulb size={20} color="#F59E0B" />
        <Text style={styles.promptsTitle}>Need inspiration? Try these prompts:</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[
          "How am I feeling right now and why?",
          "What's one thing I'm grateful for today?",
          "What challenge am I facing and how can I approach it?",
          "What would I tell my best friend in this situation?",
          "What's bringing me joy lately?",
        ].map((prompt, index) => (
          <TouchableOpacity
            key={index}
            style={styles.promptButton}
            onPress={() => setInputText(prompt)}
          >
            <Text style={styles.promptText}>{prompt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
            <BookOpen size={32} color="#3B82F6" />
            <Text style={styles.headerTitle}>AI Journal Companion</Text>
            <Text style={styles.headerSubtitle}>Express yourself freely and get gentle guidance</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map(renderMessage)}
        {isTyping && renderTypingIndicator()}
      </ScrollView>

      {renderJournalingPrompts()}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Share what's on your mind..."
          placeholderTextColor="#9CA3AF"
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isTyping}
        >
          <LinearGradient
            colors={inputText.trim() ? ['#3B82F6', '#1D4ED8'] : ['#9CA3AF', '#6B7280']}
            style={styles.sendButtonGradient}
          >
            <Send size={20} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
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
    textAlign: 'center',
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  messageContainer: {
    marginBottom: 16,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiMessageContainer: {
    alignItems: 'flex-start',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  userAvatar: {
    backgroundColor: '#3B82F6',
  },
  aiAvatar: {
    backgroundColor: '#10B981',
  },
  messageSender: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginRight: 8,
  },
  messageTime: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
  },
  userMessage: {
    backgroundColor: '#3B82F6',
    borderBottomRightRadius: 4,
  },
  aiMessage: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  aiMessageText: {
    color: '#374151',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
    marginRight: 4,
  },
  promptsContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingLeft: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  promptsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  promptsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginLeft: 8,
  },
  promptButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  promptText: {
    fontSize: 14,
    color: '#374151',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#374151',
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonGradient: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});