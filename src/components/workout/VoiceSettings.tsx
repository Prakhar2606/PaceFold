import { useEffect } from 'react';

import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    AudioLines,
    RotateCcw,
    Volume2,
    X,
} from 'lucide-react-native';

import { useVoiceStore } from '@/store/useVoiceStore';

import { voiceCoach } from '@/engines/VoiceCoach';

interface VoiceSettingsProps {
  visible: boolean;
  onClose: () => void;
}

interface ToggleRowProps {
  title: string;
  description: string;
  value: boolean;
  onChange: () => void;
}

function ToggleRow({
  title,
  description,
  value,
  onChange,
}: ToggleRowProps) {

  return (
    <View style={styles.toggleRow}>

      <View style={styles.flex}>

        <Text style={styles.optionTitle}>
          {title}
        </Text>

        <Text style={styles.description}>
          {description}
        </Text>

      </View>

      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onChange}
        trackColor={{
          false: '#454A45',
          true: '#B6F43B',
        }}
        thumbColor={
          value ? '#101211' : '#A4AAA5'
        }
      />

    </View>
  );
}

export default function VoiceSettings({
  visible,
  onClose,
}: VoiceSettingsProps) {

  const {
    settings,
    toggleVoice,
    setLanguage,
    setRate,
    toggleRepAnnouncements,
    toggleCountdown,
    toggleMotivation,
    resetSettings,
  } = useVoiceStore();

  useEffect(() => {

    if (!visible) {
      void voiceCoach.stop();
    }

  }, [visible]);

  const handleClose = () => {

    void voiceCoach.stop();

    onClose();
  };

  const handleToggleVoice = () => {

    void voiceCoach.stop();

    toggleVoice();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >

      <SafeAreaView style={styles.container}>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.header}>

            <View style={styles.heroIcon}>

              <AudioLines
                size={30}
                color="#B6F43B"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.heading}>
                Voice Coach
              </Text>

              <Text style={styles.description}>
                Your hands-free fitness companion
              </Text>

            </View>

            <Pressable
              style={styles.closeButton}
              onPress={handleClose}
              accessibilityLabel="Close voice settings"
              accessibilityRole="button"
            >

              <X size={23} color="#F5F7F5" />

            </Pressable>

          </View>

          <View style={styles.card}>

            <ToggleRow
              title="Voice guidance"
              description="Spoken workout instructions"
              value={settings.enabled}
              onChange={handleToggleVoice}
            />

            <View style={styles.divider} />

            <Text style={styles.label}>
              COACH LANGUAGE
            </Text>

            <View style={styles.row}>

              {([
                {
                  id: 'en-IN',
                  title: 'English',
                },
                {
                  id: 'hi-IN',
                  title: 'हिन्दी',
                },
              ] as const).map((language) => (

                <Pressable
                  key={language.id}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected:
                      settings.language ===
                      language.id,
                  }}
                  style={[
                    styles.option,
                    settings.language ===
                      language.id &&
                      styles.selected,
                  ]}
                  onPress={() => {

                    void voiceCoach.stop();

                    setLanguage(language.id);
                  }}
                >

                  <Text
                    style={[
                      styles.optionText,
                      settings.language ===
                        language.id &&
                        styles.selectedText,
                    ]}
                  >
                    {language.title}
                  </Text>

                </Pressable>

              ))}

            </View>

            <Text style={styles.label}>
              SPEECH SPEED
            </Text>

            <View style={styles.row}>

              {[0.8, 1.0, 1.2].map((rate) => (

                <Pressable
                  key={rate}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected:
                      settings.rate === rate,
                  }}
                  style={[
                    styles.option,
                    settings.rate === rate &&
                      styles.selected,
                  ]}
                  onPress={() => {

                    void voiceCoach.stop();

                    setRate(rate);
                  }}
                >

                  <Text
                    style={[
                      styles.optionText,
                      settings.rate === rate &&
                        styles.selectedText,
                    ]}
                  >
                    {rate.toFixed(1)}x
                  </Text>

                </Pressable>

              ))}

            </View>

          </View>

          <View style={styles.card}>

            <ToggleRow
              title="Count repetitions"
              description="Announce recorded repetitions"
              value={settings.announceReps}
              onChange={toggleRepAnnouncements}
            />

            <View style={styles.divider} />

            <ToggleRow
              title="Countdown announcements"
              description="Preparation and timer warnings"
              value={settings.announceCountdown}
              onChange={toggleCountdown}
            />

            <View style={styles.divider} />

            <ToggleRow
              title="Motivational messages"
              description="Encouragement during training"
              value={settings.motivationalMessages}
              onChange={toggleMotivation}
            />

          </View>

          <Pressable
            style={styles.testButton}
            accessibilityRole="button"
            onPress={() => {

              void voiceCoach.testVoice(settings);
            }}
          >

            <Volume2
              size={23}
              color="#101211"
            />

            <Text style={styles.testText}>
              Test coach voice
            </Text>

          </Pressable>

          <Pressable
            style={styles.resetButton}
            accessibilityRole="button"
            onPress={() => {

              void voiceCoach.stop();

              resetSettings();
            }}
          >

            <RotateCcw
              size={19}
              color="#A4AAA5"
            />

            <Text style={styles.description}>
              Reset voice settings
            </Text>

          </Pressable>

          <Text style={styles.note}>
            Voice availability and pronunciation
            depend on your device's text-to-speech
            engine. Preferences are saved locally.
          </Text>

        </ScrollView>

      </SafeAreaView>

    </Modal>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 22,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  description: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 24,
    padding: 18,
    gap: 18,
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  optionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#343B34',
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.4,
  },

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  option: {
    flex: 1,
    minHeight: 48,
    backgroundColor: '#191D1A',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selected: {
    backgroundColor: '#26391D',
    borderColor: '#B6F43B',
  },

  optionText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  selectedText: {
    color: '#B6F43B',
  },

  testButton: {
    backgroundColor: '#B6F43B',
    minHeight: 60,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  testText: {
    color: '#101211',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },

  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    padding: 12,
  },

  note: {
    color: '#8A948B',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 19,
    textAlign: 'center',
  },
});