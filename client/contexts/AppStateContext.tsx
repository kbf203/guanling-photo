import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  hasSeenOnboarding: boolean;
  setHasSeenOnboarding: (value: boolean) => Promise<void>;
}

const AppStateContext = createContext<AppState>({
  hasSeenOnboarding: false,
  setHasSeenOnboarding: async () => {},
});

export function useAppState() {
  return useContext(AppStateContext);
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [hasSeenOnboarding, setHasSeenOnboardingState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 从存储中读取引导页状态
    AsyncStorage.getItem('hasSeenOnboarding').then(value => {
      if (value === 'true') {
        setHasSeenOnboardingState(true);
      }
      setIsLoading(false);
    });
  }, []);

  const setHasSeenOnboarding = useCallback(async (value: boolean) => {
    setHasSeenOnboardingState(value);
    await AsyncStorage.setItem('hasSeenOnboarding', value ? 'true' : 'false');
  }, []);

  if (isLoading) {
    return null; // 或者返回一个loading组件
  }

  return (
    <AppStateContext.Provider value={{ hasSeenOnboarding, setHasSeenOnboarding }}>
      {children}
    </AppStateContext.Provider>
  );
}
