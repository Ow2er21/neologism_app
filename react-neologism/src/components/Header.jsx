import { Link } from 'react-router-dom';
import './Header.css';

function Header({ currentUser, onLogout }) {
  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          📖 Словарь неологизмов
        </Link>
        
        <nav className="nav">
          {currentUser ? (
            <>
              <span className="user-greeting">Привет, {currentUser.username}!</span>
              <Link to="/add" className="btn btn-primary btn-small">
                + Добавить слово
              </Link>
              <button onClick={onLogout} className="btn btn-secondary btn-small">
                Выход
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary btn-small">
                Вход
              </Link>
              <Link to="/register" className="btn btn-secondary btn-small">
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
