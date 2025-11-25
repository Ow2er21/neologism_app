import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getNeologismById, updateNeologism, deleteNeologism } from '../services/firebaseService';
import './Form.css';

function ViewNeologism({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [neologism, setNeologism] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNeologism();
  }, [id, navigate]);

  const loadNeologism = async () => {
    setLoading(true);
    try {
      const neo = await getNeologismById(id);
      if (neo) {
        setNeologism(neo);
        setWord(neo.word);
        setDefinition(neo.definition);
        setExample(neo.example || '');
        setCategory(neo.category || '');
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Ошибка при загрузке неологизма:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateNeologism(id, word, definition, example, category);
      setIsEditing(false);
      setNeologism(updated);
    } catch (err) {
      alert('Ошибка при обновлении');
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Вы уверены, что хотите удалить "${neologism.word}"?`)) {
      try {
        await deleteNeologism(id);
        navigate('/');
      } catch (error) {
        alert('Ошибка при удалении');
      }
    }
  };

  if (loading) {
    return (
      <div className="form-container">
        <div className="container">
          <div className="form-card">
            <h2>Загрузка...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (!neologism) return null;

  const canEdit = neologism.userId === currentUser.id;

  return (
    <div className="form-container">
      <div className="container">
        <div className="form-card view-card">
          {!isEditing ? (
            <>
              <div className="detail-header">
                <h1 className="detail-word">{neologism.word}</h1>
                {neologism.category && (
                  <span className="category-badge category-large">{neologism.category}</span>
                )}
              </div>
              
              <div className="detail-section">
                <h3>Определение</h3>
                <p className="detail-definition">{neologism.definition}</p>
              </div>
              
              {neologism.example && (
                <div className="detail-section">
                  <h3>Пример использования</h3>
                  <p className="detail-example"><em>{neologism.example}</em></p>
                </div>
              )}
              
              <div className="detail-meta">
                <p><strong>Автор:</strong> {neologism.username}</p>
                <p><strong>Добавлено:</strong> {new Date(neologism.createdAt).toLocaleString('ru-RU')}</p>
              </div>
              
              <div className="form-actions">
                <button onClick={() => navigate('/')} className="btn btn-secondary">
                  ← Назад к списку
                </button>
                
                {canEdit && (
                  <>
                    <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                      Изменить
                    </button>
                    <button onClick={handleDelete} className="btn btn-danger">
                      Удалить
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <h1>Изменить неологизм</h1>
              
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label htmlFor="word">Слово *</label>
                  <input
                    type="text"
                    id="word"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="definition">Определение *</label>
                  <textarea
                    id="definition"
                    value={definition}
                    onChange={(e) => setDefinition(e.target.value)}
                    rows="4"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="example">Пример использования</label>
                  <textarea
                    id="example"
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    rows="3"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="category">Категория</label>
                  <input
                    type="text"
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
                
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Сохранить изменения
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary">
                    Отмена
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewNeologism;
