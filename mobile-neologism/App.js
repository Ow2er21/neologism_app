import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DictionaryScreen from './src/screens/DictionaryScreen';
import AddNeologismScreen from './src/screens/AddNeologismScreen';
import ViewNeologismScreen from './src/screens/ViewNeologismScreen';

import { colors } from './src/styles/colors';

const Stack = createNativeStackNavigator();

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await AsyncStorage.getItem('currentUser');
      if (user) {
        setCurrentUser(JSON.parse(user));
      }
    } catch (error) {
      console.error('Ошибка при загрузке пользователя:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (user) => {
    setCurrentUser(user);
    await AsyncStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    await AsyncStorage.removeItem('currentUser');
  };

  if (loading) {
    return null;
  }

  return (
    <>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: colors.surface,
            },
            headerTintColor: colors.primary,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerShadowVisible: false,
          }}
        >
          {currentUser ? (
            <>
              <Stack.Screen
                name="Dictionary"
                options={{ headerShown: false }}
              >
                {(props) => (
                  <DictionaryScreen
                    {...props}
                    currentUser={currentUser}
                    onLogout={handleLogout}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen
                name="AddNeologism"
                options={{
                  title: 'Добавить неологизм',
                  headerBackTitle: 'Назад',
                }}
              >
                {(props) => (
                  <AddNeologismScreen {...props} currentUser={currentUser} />
                )}
              </Stack.Screen>
              <Stack.Screen
                name="ViewNeologism"
                options={{
                  title: 'Просмотр',
                  headerBackTitle: 'Назад',
                }}
              >
                {(props) => (
                  <ViewNeologismScreen {...props} currentUser={currentUser} />
                )}
              </Stack.Screen>
            </>
          ) : (
            <>
              <Stack.Screen
                name="Login"
                options={{ headerShown: false }}
              >
                {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
              </Stack.Screen>
              <Stack.Screen
                name="Register"
                options={{
                  title: 'Регистрация',
                  headerBackTitle: 'Назад',
                }}
              >
                {(props) => <RegisterScreen {...props} onLogin={handleLogin} />}
              </Stack.Screen>
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
