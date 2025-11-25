import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addNeologism } from '../services/firebaseService';
import './Form.css';

function AddNeologism({ currentUser }) {
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!word || !definition) {
      setError('Слово и определение обязательны для заполнения');
      return;
    }

    setLoading(true);
    try {
      await addNeologism(word, definition, example, category, currentUser.id, currentUser.username);
      setSuccess(`Неологизм "${word}" успешно добавлен!`);
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError('Произошла ошибка при добавлении неологизма');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="container">
        <div className="form-card">
          <h1>Добавить новый неологизм</h1>
          
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="word">Слово *</label>
              <input
                type="text"
                id="word"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="Введите новое слово"
                required
                autoFocus
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="definition">Определение *</label>
              <textarea
                id="definition"
                value={definition}
                onChange={(e) => setDefinition(e.target.value)}
                placeholder="Опишите значение слова"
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
                placeholder="Приведите пример использования слова в предложении"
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
                placeholder="Например: технологии, интернет, сленг, профессионализм"
              />
              <small>Укажите тематическую категорию слова</small>
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button type="button" onClick={() => navigate('/')} className="btn btn-secondary" disabled={loading}>
                Отмена
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddNeologism;
