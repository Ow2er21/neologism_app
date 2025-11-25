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
import { registerUser } from '../services/firebaseService';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors } from '../styles/colors';
import { commonStyles } from '../styles/commonStyles';

export default function RegisterScreen({ navigation, onLogin }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleRegister = async () => {
    if (!username.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните все поля');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Ошибка', 'Введите корректный email адрес');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Ошибка', 'Пароль должен быть не менее 6 символов');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Ошибка', 'Пароли не совпадают');
      return;
    }

    setLoading(true);
    try {
      const user = await registerUser(username, email, password);
      Alert.alert('Успех', 'Регистрация прошла успешно!', [
        {
          text: 'OK',
          onPress: () => onLogin(user),
        },
      ]);
    } catch (error) {
      Alert.alert('Ошибка регистрации', error.message);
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
          <Text style={styles.headerTitle}>Регистрация</Text>
          <Text style={styles.headerSubtitle}>
            Создайте аккаунт для добавления неологизмов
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
            label="Email"
            placeholder="Введите email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Пароль"
            placeholder="Введите пароль (минимум 6 символов)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Input
            label="Подтвердите пароль"
            placeholder="Повторите пароль"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <Button
            title="Зарегистрироваться"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Уже есть аккаунт? </Text>
            <Button
              title="Войти"
              onPress={() => navigation.navigate('Login')}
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

  registerButton: {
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
