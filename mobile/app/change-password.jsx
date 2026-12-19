import { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Eye, EyeOff } from 'lucide-react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { changePassword } from '../api/auth';
import ScreenGradientBackground from '../components/ScreenGradientBackground';

export default function ChangePassword() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const newRef = useRef(null);
  const confirmRef = useRef(null);

  const clearError = () => { if (errorMsg) setErrorMsg(''); };
  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const tooShort = newPassword.length > 0 && newPassword.length < 6;
  const canSave = currentPassword.length > 0 && newPassword.length >= 6 && !mismatch && confirmPassword.length > 0 && !saving;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/settings');
  };

  const handleSave = async () => {
    if (!canSave) {
      if (!currentPassword || !newPassword || !confirmPassword) setErrorMsg('Please fill in all fields');
      else if (tooShort) setErrorMsg('New password must be at least 6 characters');
      else if (mismatch) setErrorMsg('New passwords do not match');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSaving(false);
      goBack();
    } catch (error) {
      setSaving(false);
      setErrorMsg(error.message || "Couldn't change your password. Please try again.");
    }
  };

  const eyeButton = (visible, toggle, label) => (
    <TouchableOpacity
      style={styles.eyeButton}
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={visible ? `Hide ${label}` : `Show ${label}`}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      {visible ? <EyeOff color={colors.textMuted} size={20} /> : <Eye color={colors.textMuted} size={20} />}
    </TouchableOpacity>
  );

  return (
    <ScreenGradientBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} accessibilityRole="button" accessibilityLabel="Go back">
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Change Password</Text>
          <View style={{ width: 44 }} />
        </View>

        {errorMsg ? <Text accessibilityRole="alert" style={styles.errorText}>{errorMsg}</Text> : null}

        <Text style={styles.label}>Current Password</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={(t) => { setCurrentPassword(t); clearError(); }}
            placeholder="Enter current password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showCurrent}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="next"
            onSubmitEditing={() => newRef.current?.focus()}
            blurOnSubmit={false}
            accessibilityLabel="Current password"
          />
          {eyeButton(showCurrent, () => setShowCurrent((v) => !v), 'current password')}
        </View>

        <Text style={styles.label}>New Password</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            ref={newRef}
            style={styles.input}
            value={newPassword}
            onChangeText={(t) => { setNewPassword(t); clearError(); }}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showNew}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            blurOnSubmit={false}
            accessibilityLabel="New password"
          />
          {eyeButton(showNew, () => setShowNew((v) => !v), 'new password')}
        </View>
        {tooShort ? <Text style={styles.fieldHint}>Use at least 6 characters.</Text> : null}

        <Text style={styles.label}>Confirm New Password</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            ref={confirmRef}
            style={styles.input}
            value={confirmPassword}
            onChangeText={(t) => { setConfirmPassword(t); clearError(); }}
            placeholder="Re-enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showNew}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={handleSave}
            accessibilityLabel="Confirm new password"
          />
          {eyeButton(showNew, () => setShowNew((v) => !v), 'new password')}
        </View>
        {mismatch ? <Text style={styles.fieldHint}>Passwords don't match yet.</Text> : null}

        <TouchableOpacity
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Update password"
          accessibilityState={{ disabled: saving, busy: saving }}
        >
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.saveButtonText}>Update Password</Text>
          )}
        </TouchableOpacity>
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
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 6,
      paddingRight: 6,
    },
    eyeButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    fieldHint: { color: colors.dangerText, fontSize: 12, lineHeight: 16, marginBottom: 12, marginLeft: 4 },
    saveButtonDisabled: { opacity: 0.45 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    topBarTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    errorText: {
      color: colors.dangerText,
      fontSize: 13,
      marginBottom: 14,
      textAlign: 'center',
    },
    label: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 6,
      marginLeft: 4,
    },
    input: {
      flex: 1,
      padding: 14,
      color: colors.text,
      fontSize: 15,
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