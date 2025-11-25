import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { loginUser } from '../services/firebaseService';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors } from '../styles/colors';
import { commonStyles } from '../styles/commonStyles';

export default function LoginScreen({ navigation, onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните все поля');
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser(username, password);
      onLogin(user);
    } catch (error) {
      Alert.alert('Ошибка входа', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={commonStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Добро пожаловать!</Text>
          <Text style={styles.headerSubtitle}>
            Войдите в свой аккаунт для доступа к словарю неологизмов
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Имя пользователя"
            placeholder="Введите имя пользователя"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <Input
            label="Пароль"
            placeholder="Введите пароль"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title="Войти"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Нет аккаунта? </Text>
            <Button
              title="Зарегистрироваться"
              onPress={() => navigation.navigate('Register')}
              variant="secondary"
              size="small"
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },

  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },

  headerSubtitle: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
  },

  form: {
    width: '100%',
  },

  loginButton: {
    marginTop: 8,
  },

  footer: {
    marginTop: 24,
    alignItems: 'center',
  },

  footerText: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 8,
  },
});
