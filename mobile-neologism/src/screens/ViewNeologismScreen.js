import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getNeologismById, updateNeologism } from '../services/firebaseService';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors } from '../styles/colors';
import { commonStyles } from '../styles/commonStyles';

export default function ViewNeologismScreen({ route, navigation, currentUser }) {
  const { id } = route.params;
  const [neologism, setNeologism] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    loadNeologism();
  }, [id]);

  const loadNeologism = async () => {
    try {
      const data = await getNeologismById(id);
      if (data) {
        setNeologism(data);
        setWord(data.word);
        setDefinition(data.definition);
        setExample(data.example || '');
        setCategory(data.category || '');
      } else {
        Alert.alert('Ошибка', 'Неологизм не найден', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось загрузить неологизм');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!word.trim() || !definition.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните слово и определение');
      return;
    }

    setSaving(true);
    try {
      await updateNeologism(
        id,
        word.trim(),
        definition.trim(),
        example.trim(),
        category.trim()
      );

      Alert.alert('Успех', 'Неологизм успешно обновлен!');
      setEditing(false);
      loadNeologism();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось обновить неологизм');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setWord(neologism.word);
    setDefinition(neologism.definition);
    setExample(neologism.example || '');
    setCategory(neologism.category || '');
    setEditing(false);
  };

  if (loading) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!neologism) {
    return null;
  }

  const isOwner = neologism.userId === currentUser.id;

  return (
    <KeyboardAvoidingView
      style={commonStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {editing ? (
          <View style={styles.form}>
            <Text style={styles.headerTitle}>Редактирование</Text>

            <Input
              label="Слово *"
              placeholder="Введите слово"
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
                onPress={handleCancel}
                variant="secondary"
                style={styles.button}
              />
              <Button
                title="Сохранить"
                onPress={handleSave}
                loading={saving}
                style={styles.button}
              />
            </View>
          </View>
        ) : (
          <View style={styles.viewContainer}>
            <View style={styles.header}>
              <Text style={styles.word}>{neologism.word}</Text>
              {neologism.category && (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{neologism.category}</Text>
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Определение</Text>
              <Text style={styles.definition}>{neologism.definition}</Text>
            </View>

            {neologism.example && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Пример</Text>
                <View style={styles.exampleContainer}>
                  <Text style={styles.example}>{neologism.example}</Text>
                </View>
              </View>
            )}

            <View style={styles.metadata}>
              <Text style={styles.metadataText}>
                Автор: {neologism.username}
              </Text>
              <Text style={styles.metadataText}>
                Создано: {new Date(neologism.createdAt).toLocaleDateString('ru-RU', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>

            {isOwner && (
              <Button
                title="Редактировать"
                onPress={() => setEditing(true)}
                style={styles.editButton}
              />
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },

  viewContainer: {
    flex: 1,
  },

  header: {
    marginBottom: 24,
  },

  word: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },

  categoryBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },

  categoryText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },

  section: {
    marginBottom: 24,
  },

  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },

  definition: {
    fontSize: 18,
    color: colors.text,
    lineHeight: 28,
  },

  exampleContainer: {
    backgroundColor: colors.surfaceLight,
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },

  example: {
    fontSize: 16,
    color: colors.textLight,
    fontStyle: 'italic',
    lineHeight: 24,
  },

  metadata: {
    backgroundColor: colors.surfaceLight,
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },

  metadataText: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },

  editButton: {
    marginTop: 8,
  },

  form: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 24,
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
