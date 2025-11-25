import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { addNeologism } from '../services/firebaseService';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors } from '../styles/colors';
import { commonStyles } from '../styles/commonStyles';

export default function AddNeologismScreen({ navigation, currentUser }) {
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!word.trim() || !definition.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните слово и определение');
      return;
    }

    setLoading(true);
    try {
      await addNeologism(
        word.trim(),
        definition.trim(),
        example.trim(),
        category.trim(),
        currentUser.id,
        currentUser.username
      );

      Alert.alert('Успех', 'Неологизм успешно добавлен!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить неологизм');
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
          <Text style={styles.headerTitle}>Добавить неологизм</Text>
          <Text style={styles.headerSubtitle}>
            Создайте новое слово для словаря
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Слово *"
            placeholder="Введите новое слово"
            value={word}
            onChangeText={setWord}
          />

          <Input
            label="Определение *"
            placeholder="Что означает это слово?"
            value={definition}
            onChangeText={setDefinition}
            multiline
            numberOfLines={4}
          />

          <Input
            label="Пример использования"
            placeholder="Пример предложения с этим словом"
            value={example}
            onChangeText={setExample}
            multiline
            numberOfLines={3}
          />

          <Input
            label="Категория"
            placeholder="Например: технологии, сленг, интернет"
            value={category}
            onChangeText={setCategory}
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Отмена"
              onPress={() => navigation.goBack()}
              variant="secondary"
              style={styles.button}
            />
            <Button
              title="Добавить"
              onPress={handleSubmit}
              loading={loading}
              style={styles.button}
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
    padding: 20,
  },

  header: {
    marginBottom: 24,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },

  headerSubtitle: {
    fontSize: 16,
    color: colors.textLight,
  },

  form: {
    flex: 1,
  },

  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },

  button: {
    flex: 1,
  },
});
