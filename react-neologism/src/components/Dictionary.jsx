import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { searchNeologisms, getCategories, deleteNeologism } from '../services/firebaseService';
import './Dictionary.css';

function Dictionary({ currentUser }) {
  const [neologisms, setNeologisms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [searchQuery, categoryFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const results = await searchNeologisms(searchQuery, categoryFilter);
      setNeologisms(results);
      const cats = await getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, word) => {
    if (window.confirm(`Вы уверены, что хотите удалить "${word}"?`)) {
      try {
        await deleteNeologism(id);
        loadData();
      } catch (error) {
        console.error('Ошибка при удалении:', error);
        alert('Ошибка при удалении неологизма');
      }
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
  };

  return (
    <div className="dictionary-container">
      <div className="container">
        <div className="page-header">
          <h1>Словарь неологизмов</h1>
          <p className="subtitle">Изучайте и создавайте новые слова современного русского языка</p>
        </div>

        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-group">
              <input
                type="text"
                placeholder="🔍 Поиск по слову или определению..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            
            {categories.length > 0 && (
              <div className="filter-group">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">Все категории</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}
            
            {(searchQuery || categoryFilter) && (
              <button type="button" onClick={resetFilters} className="btn btn-secondary btn-small">
                Сбросить фильтры
              </button>
            )}
          </form>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="empty-icon">⏳</div>
            <h2>Загрузка...</h2>
          </div>
        ) : neologisms.length > 0 ? (
          <div className="neologisms-grid">
            {neologisms.map(neo => (
              <div key={neo.id} className="neologism-card">
                <div className="card-header">
                  <h3 className="neologism-word">{neo.word}</h3>
                  {neo.category && (
                    <span className="category-badge">{neo.category}</span>
                  )}
                </div>
                
                <p className="neologism-definition">{neo.definition}</p>
                
                {neo.example && (
                  <div className="neologism-example">
                    <strong>Пример:</strong> <em>{neo.example}</em>
                  </div>
                )}
                
                <div className="card-footer">
                  <span className="author-info">
                    Автор: {neo.username} | {new Date(neo.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                  
                  <div className="card-actions">
                    <Link to={`/view/${neo.id}`} className="btn btn-primary btn-small">
                      Просмотр
                    </Link>
                    {neo.userId === currentUser.id && (
                      <button
                        onClick={() => handleDelete(neo.id, neo.word)}
                        className="btn btn-danger btn-small"
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h2>Словарь пока пуст</h2>
            <p>Станьте первым, кто добавит неологизм!</p>
            <Link to="/add" className="btn btn-primary">
              + Добавить первое слово
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dictionary;
