import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import SigninScreen from './src/screens/SigninScreen';
import SignupScreen from './src/screens/SignupScreen';
import MainScreen from './src/screens/MainScreen';
import EmailVerificationScreen from './src/screens/EmailVerificationScreen';

type Screen = 'signin' | 'signup' | 'emailVerification';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<Screen>('signin');
  const [verificationEmail, setVerificationEmail] = useState<string>('');

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (user) {
    return <MainScreen />;
  }

  const handleSignupSuccess = (email: string) => {
    setVerificationEmail(email);
    setCurrentScreen('emailVerification');
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'signin' && (
        <SigninScreen onNavigateToSignup={() => setCurrentScreen('signup')} />
      )}
      {currentScreen === 'signup' && (
        <SignupScreen
          onNavigateToSignin={() => setCurrentScreen('signin')}
          onSignupSuccess={handleSignupSuccess}
        />
      )}
      {currentScreen === 'emailVerification' && (
        <EmailVerificationScreen
          email={verificationEmail}
          onBackToLogin={() => setCurrentScreen('signin')}
        />
      )}
      <StatusBar style="auto" />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
});
