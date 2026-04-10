import {useEffect, useRef} from 'react';
import {AppState, AppStateStatus} from 'react-native';

export const useAppState = (onChange: (state: AppStateStatus) => void) => {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      appState.current = nextState;
      onChange(nextState);
    });
    return () => subscription.remove();
  }, [onChange]);

  return appState.current;
};
