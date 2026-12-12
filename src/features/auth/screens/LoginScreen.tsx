import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors, radii, spacing, touchTargets } from '../../../theme';
import { AuthHeader } from '../components/AuthHeader';
import { AuthInput } from '../components/AuthInput';
import { AuthButton } from '../components/AuthButton';
import { DemoCredentialsCard } from '../components/DemoCredentialsCard';
import { useAuth } from '../context/AuthContext';
import { validateIdentifier, validatePassword } from '../utils/validation';
import type { AuthStackScreenProps } from '../../../navigation/navigation.types';

interface LoginScreenProps {
  navigation?: AuthStackScreenProps<'Login'>['navigation'];
  route?: AuthStackScreenProps<'Login'>['route'];
  onNavigateToRegister?: () => void;
}

const DECORATIVE_STARS = [
  { top: 34, left: 28, size: 3, opacity: 0.55 },
  { top: 72, right: 44, size: 2, opacity: 0.45 },
  { top: 120, left: 64, size: 2, opacity: 0.35 },
  { top: 156, right: 26, size: 3, opacity: 0.5 },
  { top: 240, left: 18, size: 2, opacity: 0.3 },
  { top: 310, right: 20, size: 2, opacity: 0.35 },
] as const;

export const LoginScreen: React.FC<LoginScreenProps> = ({
  navigation,
  onNavigateToRegister,
}) => {
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIdentifierChange = (text: string) => {
    setIdentifier(text);
    if (errors.identifier) {
      setErrors((prev) => ({ ...prev, identifier: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handleApplyDemoCredentials = (demoId: string, demoPass: string) => {
    setIdentifier(demoId);
    setPassword(demoPass);
    setErrors({});
    setApiError(null);
  };

  const handleLogin = async () => {
    setApiError(null);

    const identifierValidation = validateIdentifier(identifier);
    const passwordValidation = validatePassword(password);

    if (!identifierValidation.isValid || !passwordValidation.isValid) {
      setErrors({
        identifier: identifierValidation.error,
        password: passwordValidation.error,
      });
      return;
    }

    setIsSubmitting(true);
    const result = await login({ identifier, password });
    setIsSubmitting(false);

    if (!result.success) {
      setApiError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleGoToRegister = () => {
    if (onNavigateToRegister) {
      onNavigateToRegister();
    } else if (navigation) {
      navigation.navigate('Register');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      {/* Lightweight Decorative Cosmic Backdrop */}
      <View style={styles.cosmicBackdrop} pointerEvents="none" accessibilityElementsHidden>
        <View style={styles.nebulaGlowBlue} />
        <View style={styles.nebulaGlowPurple} />
        {DECORATIVE_STARS.map((star, index) => (
          <View
            key={index}
            style={[
              styles.starDot,
              {
                top: star.top,
                left: 'left' in star ? star.left : undefined,
                right: 'right' in star ? star.right : undefined,
                width: star.size,
                height: star.size,
                borderRadius: star.size / 2,
                opacity: star.opacity,
              },
            ]}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 1–5. Emblem, App Name, Tagline, Welcome Heading & Description */}
          <AuthHeader
            tagline="Explore the Universe, Discover Science."
            title="Welcome Back, Explorer!"
            subtitle="Sign in to continue your journey through the universe."
          />

          {/* API Authentication Error Banner */}
          {!!apiError && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Feather name="alert-triangle" size={18} color="#FCA5A5" />
              <Text style={styles.errorBannerText}>{apiError}</Text>
            </View>
          )}

          {/* 6–10. Login Form Card */}
          <View style={styles.formCard}>
            <AuthInput
              label="Username or Email"
              placeholder="e.g. emilys or explorer@astrion.space"
              value={identifier}
              onChangeText={handleIdentifierChange}
              leftIcon="user"
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.identifier}
            />

            <AuthInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={handlePasswordChange}
              leftIcon="lock"
              isPassword
              error={errors.password}
            />

            <AuthButton
              title="Sign In"
              rightIcon="arrow-right"
              onPress={handleLogin}
              isLoading={isSubmitting}
              accessibilityLabel="Sign In to ASTRION"
              style={styles.loginButton}
            />

            <TouchableOpacity
              style={styles.switchButton}
              onPress={handleGoToRegister}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="New to ASTRION? Create Account"
            >
              <Text style={styles.switchText}>New to ASTRION? </Text>
              <Text style={styles.switchLink}>Create Account.</Text>
            </TouchableOpacity>
          </View>

          {/* DummyJSON Quick Fill Testing Helper */}
          <DemoCredentialsCard onApplyCredentials={handleApplyDemoCredentials} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cosmicBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  nebulaGlowBlue: {
    position: 'absolute',
    top: -90,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  nebulaGlowPurple: {
    position: 'absolute',
    top: 80,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(129, 140, 248, 0.09)',
  },
  starDot: {
    position: 'absolute',
    backgroundColor: '#E2E8F0',
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorBg,
    borderColor: colors.error,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: 10,
  },
  errorBannerText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: 'rgba(21, 25, 38, 0.92)',
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.22)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  loginButton: {
    marginTop: spacing.xs,
  },
  switchButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    minHeight: touchTargets.minHeight,
    paddingHorizontal: spacing.sm,
    flexWrap: 'wrap',
  },
  switchText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  switchLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
});
