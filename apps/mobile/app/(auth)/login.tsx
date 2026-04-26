import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { signInWithEmail, signInWithGoogle, isLoading } = useAuthStore();

  async function handleEmailLogin() {
    setError(null);
    const err = await signInWithEmail(email.trim(), password);
    if (err) {
      setError(err);
    } else {
      router.replace('/(tabs)/');
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    const err = await signInWithGoogle();
    if (err) setError(err);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-center text-primary mb-2">
          AI Contacts Book
        </Text>
        <Text className="text-base text-muted text-center mb-10">
          Never forget who called.
        </Text>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <Text className="text-red-600 text-sm">{error}</Text>
          </View>
        )}

        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-3 text-base"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!isLoading}
        />
        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-6 text-base"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />

        <Pressable
          className="bg-primary rounded-xl py-4 mb-3 items-center"
          onPress={handleEmailLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Sign In</Text>
          )}
        </Pressable>

        <Pressable
          className="border border-slate-200 rounded-xl py-4 mb-6 items-center"
          onPress={handleGoogleLogin}
          disabled={isLoading}
        >
          <Text className="text-slate-700 font-semibold text-base">Continue with Google</Text>
        </Pressable>

        <Link href="/(auth)/signup" asChild>
          <Pressable className="items-center">
            <Text className="text-muted text-sm">
              No account? <Text className="text-primary font-semibold">Sign up</Text>
            </Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
