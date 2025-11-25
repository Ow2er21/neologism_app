import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { searchNeologisms, getCategories, deleteNeologism } from '../services/firebaseService';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors } from '../styles/colors';
import { commonStyles } from '../styles/commonStyles';

export default function DictionaryScreen({ navigation, currentUser, onLogout }) {
  const [neologisms, setNeologisms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [searchQuery, categoryFilter]);

  const loadData = async () => {
    try {
      const results = await searchNeologisms(searchQuery, categoryFilter);
      setNeologisms(results);
      const cats = await getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить данные');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDelete = (id, word) => {
    Alert.alert(
      'Удаление',
      `Вы уверены, что хотите удалить "${word}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNeologism(id);
              loadData();
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось удалить неологизм');
            }
          },
        },
      ]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
  };

  const renderNeologismCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.wordText}>{item.word}</Text>
        {item.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        )}
      </View>

      <Text style={styles.definitionText}>{item.definition}</Text>

      {item.example && (
        <View style={styles.exampleContainer}>
          <Text style={styles.exampleLabel}>Пример: </Text>
          <Text style={styles.exampleText}>{item.example}</Text>
        </View>
      )}

      <View style={styles.cardFooter}>
        <Text style={styles.authorText}>
          {item.username} • {new Date(item.createdAt).toLocaleDateString('ru-RU')}
        </Text>

        <View style={styles.actionButtons}>
          <Button
            title="Просмотр"
            onPress={() => navigation.navigate('ViewNeologism', { id: item.id })}
            variant="secondary"
            size="small"
            style={styles.actionButton}
          />
          {item.userId === currentUser.id && (
            <Button
              title="Удалить"
              onPress={() => handleDelete(item.id, item.word)}
              variant="danger"
              size="small"
              style={styles.actionButton}
            />
          )}
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📚</Text>
      <Text style={styles.emptyTitle}>Словарь пока пуст</Text>
      <Text style={styles.emptyText}>Станьте первым, кто добавит неологизм!</Text>
      <Button
        title="Добавить первое слово"
        onPress={() => navigation.navigate('AddNeologism')}
        style={styles.emptyButton}
      />
    </View>
  );

  return (
    <View style={commonStyles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Словарь неологизмов</Text>
            <Text style={styles.headerSubtitle}>Привет, {currentUser.username}!</Text>
          </View>
          <Button
            title="Выйти"
            onPress={onLogout}
            variant="secondary"
            size="small"
          />
        </View>

        <Input
          placeholder="🔍 Поиск по слову или определению..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />

        {categories.length > 0 && (
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={categoryFilter}
              onValueChange={setCategoryFilter}
              style={styles.picker}
            >
              <Picker.Item label="Все категории" value="" />
              {categories.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        )}

        {(searchQuery || categoryFilter) && (
          <Button
            title="Сбросить фильтры"
            onPress={resetFilters}
            variant="secondary"
            size="small"
            style={styles.resetButton}
          />
        )}
      </View>

      <FlatList
        data={neologisms}
        renderItem={renderNeologismCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading && renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddNeologism')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },

  headerSubtitle: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 4,
  },

  searchInput: {
    marginBottom: 8,
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: colors.surface,
  },

  picker: {
    height: 50,
  },

  resetButton: {
    marginTop: 4,
  },

  listContent: {
    padding: 16,
    paddingBottom: 80,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  wordText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    flex: 1,
  },

  categoryBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },

  categoryText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },

  definitionText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 12,
  },

  exampleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },

  exampleLabel: {
    fontWeight: '600',
    color: colors.text,
  },

  exampleText: {
    flex: 1,
    fontStyle: 'italic',
    color: colors.textLight,
  },

  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 12,
  },

  authorText: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 8,
  },

  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },

  actionButton: {
    flex: 1,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },

  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },

  emptyText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },

  emptyButton: {
    paddingHorizontal: 32,
  },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  fabText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '300',
  },
});
