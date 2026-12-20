import { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Image,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { User, Mail, Lock } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useAuthStore } from '../../store/useAuthStore';
import FadeInView from '../../components/FadeInView';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';
import { Button } from '../../components/ui/button';
import { FloatingInput } from '../../components/ui/floating-input';
import { PasswordInput } from '../../components/ui/password-input';
// import PodcastIllustration from '../../components/PodcastIllustration';
// import { Image } from 'react-native';
export default function Signup() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const signup = useAuthStore((s) => s.signup);
  const loading = useAuthStore((s) => s.loading);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const clearError = () => { if (errorMsg) setErrorMsg(''); };
  const canSubmit = name.trim().length > 0 && email.trim().length > 0 && password.length > 0 && !loading;

  const handleSignup = async () => {
    if (!canSubmit) return;
    setErrorMsg('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }

    const success = await signup(name.trim(), email.trim(), password);
    if (success) {
      router.replace('/(tabs)');
    } else {
      setErrorMsg(useAuthStore.getState().error || 'Sign up failed. Please try again.');
    }
  };

  return (
    <ScreenGradientBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FadeInView style={styles.container}>
            <View style={styles.heroSection}>
              <Image
                source={require('../../assets/image/signup.png')}
                style={styles.heroImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Start getting your personalized daily digest</Text>

              {errorMsg ? (
                <Text accessibilityRole="alert" style={styles.errorText}>{errorMsg}</Text>
              ) : null}

              <FloatingInput
                label="Full name"
                left={<User color={colors.textMuted} size={18} />}
                value={name}
                onChangeText={(t) => { setName(t); clearError(); }}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                blurOnSubmit={false}
                accessibilityLabel="Full name"
                style={{ marginBottom: 14 }}
              />

              <FloatingInput
                ref={emailRef}
                label="Email"
                left={<Mail color={colors.textMuted} size={18} />}
                value={email}
                onChangeText={(t) => { setEmail(t); clearError(); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                blurOnSubmit={false}
                accessibilityLabel="Email"
                style={{ marginBottom: 14 }}
              />

              <PasswordInput
                ref={passwordRef}
                label="Password"
                left={<Lock color={colors.textMuted} size={18} />}
                value={password}
                onChangeText={(t) => { setPassword(t); clearError(); }}
                autoComplete="password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSignup}
                accessibilityLabel="Password"
                requirements={[{ label: 'At least 6 characters', test: (v) => v.length >= 6 }]}
                style={{ marginBottom: 14 }}
              />

              <Button
                variant="accent"
                size="lg"
                block
                loading={loading}
                disabled={!canSubmit}
                onPress={handleSignup}
                accessibilityLabel="Sign up"
                style={{ marginTop: 8 }}
              >
                Sign Up
              </Button>

              <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.footerLink}>
                <Text style={styles.footerText}>
                  Already have an account? <Text style={styles.footerLinkText}>Log In</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    gradientBackground: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    container: {
      flex: 1,
    },
    heroSection: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 40,
      paddingBottom: 4,
    },
    formSection: {
      flex: 1,
      paddingHorizontal: 24,
      justifyContent: 'center',
      paddingTop: 0,
    },
    title: {
      color: colors.text,
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 6,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 14,
      marginBottom: 20,
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      marginBottom: 14,
      textAlign: 'center',
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    input: {
      flex: 1,
      color: colors.text,
      fontSize: 15,
      paddingVertical: 14,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 8,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    primaryButtonDisabled: { opacity: 0.45 },
    eyeButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -8,
    },
    footerLink: {
      marginTop: 24,
      alignItems: 'center',
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 14,
    },
    footerLinkText: {
      color: colors.primary,
      fontWeight: '700',
    },
    heroImage: {
      width: 240,
      height: 240,
    },
  });