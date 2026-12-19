import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ActivityIndicator, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { ChevronLeft, Camera } from 'lucide-react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { useUserStore } from '../store/useUserStore';
import ScreenGradientBackground from '../components/ScreenGradientBackground';

export default function EditProfile() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const { name: savedName, email: savedEmail, avatarUri: savedAvatar, updateProfile } = useUserStore();

  const [name, setName] = useState(savedName);
  const [avatarUri, setAvatarUri] = useState(savedAvatar);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/settings');
  };

  const isDirty = name.trim() !== (savedName || '').trim() || avatarUri !== savedAvatar;
  const canSave = name.trim().length > 0 && isDirty && !saving;

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorMsg('Photo access is off. Allow it in your device settings to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!canSave) return;
    setErrorMsg('');
    setSaving(true);
    const result = await updateProfile({ name: name.trim(), avatarUri });
    setSaving(false);

    if (result.success) {
      goBack();
    } else {
      setErrorMsg(result.error || "Couldn't update your profile. Please try again.");
    }
  };

  return (
    <ScreenGradientBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} accessibilityRole="button" accessibilityLabel="Go back">
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Edit Profile</Text>
          <View style={{ width: 44 }} />
        </View>

        {errorMsg ? <Text accessibilityRole="alert" style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={styles.avatarWrapper}
          onPress={pickImage}
          accessibilityRole="button"
          accessibilityLabel="Change profile picture"
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.cameraBadge}>
            <Camera color={colors.background} size={16} />
          </View>
        </TouchableOpacity>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={(t) => { setName(t); if (errorMsg) setErrorMsg(''); }}
          placeholder="Your name"
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
          onSubmitEditing={handleSave}
          accessibilityLabel="Name"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, styles.inputDisabled]}
          value={savedEmail}
          editable={false}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Email (cannot be changed here)"
        />

        <TouchableOpacity
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!canSave}
          accessibilityRole="button"
          accessibilityLabel="Save changes"
          accessibilityState={{ disabled: !canSave, busy: saving }}
        >
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
        {!saving && !isDirty ? <Text style={styles.hintText}>Change your name or photo to save.</Text> : null}
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      paddingTop: 50,
      paddingHorizontal: 20,
      paddingBottom: 32,
    },
    backButton: { width: 44, height: 44, alignItems: 'flex-start', justifyContent: 'center' },
    errorText: { color: colors.dangerText, fontSize: 13, lineHeight: 18, marginBottom: 14, textAlign: 'center' },
    hintText: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 10 },
    saveButtonDisabled: { opacity: 0.45 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 30,
    },
    topBarTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    avatarWrapper: {
      alignSelf: 'center',
      marginBottom: 30,
    },
    avatarImage: {
      width: 100,
      height: 100,
      borderRadius: 50,
    },
    avatarPlaceholder: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarPlaceholderText: {
      color: colors.background,
      fontSize: 36,
      fontWeight: '700',
    },
    cameraBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: colors.background,
    },
    label: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 6,
      marginLeft: 4,
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 14,
      color: colors.text,
      fontSize: 15,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputDisabled: {
      opacity: 0.5,
    },
    saveButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 10,
    },
    saveButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
  });