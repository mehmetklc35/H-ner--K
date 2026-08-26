import 'react-native-gesture-handler';

import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Sora_700Bold, Sora_600SemiBold, Sora_500Medium } from '@expo-google-fonts/sora';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LeaveProvider } from './src/context/LeaveContext';
import { EmployeeProvider } from './src/context/EmployeeContext';
import { PayrollProvider } from './src/context/PayrollContext';
import { PerformanceProvider } from './src/context/PerformanceContext';
import { AnnouncementProvider } from './src/context/AnnouncementContext';
import { AttendanceProvider } from './src/context/AttendanceContext';
import { SiteProvider } from './src/context/SiteContext';
import RootNavigator from './src/navigation/RootNavigator';
import LoginScreen from './src/screens/LoginScreen';
import IntroScreen from './src/screens/IntroScreen';
import WelcomeTransitionScreen from './src/screens/WelcomeTransitionScreen';
import { colors } from './src/theme/theme';

// Uygulamanın "kapı" bileşeni: hangi ekranın gösterileceğine burada karar
// veriyoruz. Sıra: Intro (alev) -> Login -> Welcome (serinlik) -> Ana uygulama.
function Gate() {
  const { currentUser } = useAuth();
  const [showIntro, setShowIntro] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  // hadUser: bir önceki render'da giriş yapılmış mıydı? Bunu tutmazsak,
  // her render'da currentUser dolu olduğu için welcome ekranı hep tekrar açılır.
  const hadUser = useRef(false);

  useEffect(() => {
    if (currentUser && !hadUser.current) {
      hadUser.current = true;
      setShowWelcome(true);
      const t = setTimeout(() => setShowWelcome(false), 1600);
      return () => clearTimeout(t);
    }
    if (!currentUser) {
      hadUser.current = false;
    }
  }, [currentUser]);

  if (showIntro) {
    return <IntroScreen onFinish={() => setShowIntro(false)} />;
  }
  if (!currentUser) {
    return <LoginScreen />;
  }
  if (showWelcome) {
    return <WelcomeTransitionScreen name={currentUser.name.split(' ')[0]} />;
  }
  return <RootNavigator />;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Sora_700Bold,
    Sora_600SemiBold,
    Sora_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <StatusBar style="light" />
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AuthProvider>
        <EmployeeProvider>
          <LeaveProvider>
            <PayrollProvider>
              <PerformanceProvider>
                <AnnouncementProvider>
                  <AttendanceProvider>
                    <SiteProvider>
                      <Gate />
                    </SiteProvider>
                  </AttendanceProvider>
                </AnnouncementProvider>
              </PerformanceProvider>
            </PayrollProvider>
          </LeaveProvider>
        </EmployeeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
