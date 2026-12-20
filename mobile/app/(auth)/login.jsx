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
import { Mail, Lock } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useAuthStore } from '../../store/useAuthStore';
import FadeInView from '../../components/FadeInView';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';
import { Button } from '../../components/ui/button';
import { FloatingInput } from '../../components/ui/floating-input';
import { PasswordInput } from '../../components/ui/password-input';
// import PodcastIllustration from '../../components/PodcastIllustration';
// import { Image } from 'react-native';

export default function Login() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const passwordRef = useRef(null);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  const handleLogin = async () => {
    if (!canSubmit) return;
    setErrorMsg('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address');
      return;
    }

    const success = await login(email.trim(), password);
    if (success) {
      router.replace('/(tabs)');
    } else {
      setErrorMsg(useAuthStore.getState().error || 'Login failed. Check your email and password and try again.');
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
                source={require('../../assets/image/login.png')}
                style={styles.heroImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Log in to continue your daily digest</Text>

              {errorMsg ? (
                <Text accessibilityRole="alert" style={styles.errorText}>{errorMsg}</Text>
              ) : null}

              <FloatingInput
                label="Email"
                left={<Mail color={colors.textMuted} size={18} />}
                value={email}
                onChangeText={(t) => { setEmail(t); if (errorMsg) setErrorMsg(''); }}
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
                strength={false}
                left={<Lock color={colors.textMuted} size={18} />}
                value={password}
                onChangeText={(t) => { setPassword(t); if (errorMsg) setErrorMsg(''); }}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                accessibilityLabel="Password"
                style={{ marginBottom: 14 }}
              />

              <Button
                variant="accent"
                size="lg"
                block
                loading={loading}
                disabled={!canSubmit}
                onPress={handleLogin}
                accessibilityLabel="Log in"
                style={{ marginTop: 8 }}
              >
                Log In
              </Button>

              <TouchableOpacity onPress={() => router.push('/(auth)/signup')} style={styles.footerLink}>
                <Text style={styles.footerText}>
                  Don't have an account? <Text style={styles.footerLinkText}>Sign Up</Text>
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
      paddingTop: 50,
      paddingBottom: 4,
    },
    formSection: {
      flex: 1,
      paddingHorizontal: 24,
      justifyContent: 'center',
      paddingBottom:0,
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