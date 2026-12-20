import { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { changePassword } from '../api/auth';
import ScreenGradientBackground from '../components/ScreenGradientBackground';
import { Button } from '../components/ui/button';
import { PasswordInput } from '../components/ui/password-input';

export default function ChangePassword() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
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

        <PasswordInput
          label="Current Password"
          value={currentPassword}
          onChangeText={(t) => { setCurrentPassword(t); clearError(); }}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="next"
          onSubmitEditing={() => newRef.current?.focus()}
          blurOnSubmit={false}
          accessibilityLabel="Current password"
          style={{ marginBottom: 14 }}
        />

        <PasswordInput
          ref={newRef}
          label="New Password"
          value={newPassword}
          onChangeText={(t) => { setNewPassword(t); clearError(); }}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          blurOnSubmit={false}
          accessibilityLabel="New password"
          requirements={[{ label: 'At least 6 characters', test: (v) => v.length >= 6 }]}
          style={{ marginBottom: 14 }}
        />

        <PasswordInput
          ref={confirmRef}
          label="Confirm New Password"
          value={confirmPassword}
          onChangeText={(t) => { setConfirmPassword(t); clearError(); }}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleSave}
          accessibilityLabel="Confirm new password"
          confirmOf={newPassword}
          style={{ marginBottom: 14 }}
        />

        <Button
          variant="accent"
          size="lg"
          block
          loading={saving}
          disabled={saving}
          onPress={handleSave}
          accessibilityLabel="Update password"
          style={{ marginTop: 6 }}
        >
          Update Password
        </Button>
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