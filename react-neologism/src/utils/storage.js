// Утилиты для работы с localStorage в качестве JSON базы данных

// Получить всех пользователей
export const getUsers = () => {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
};

// Сохранить пользователей
export const saveUsers = (users) => {
  localStorage.setItem('users', JSON.stringify(users));
};

// Зарегистрировать нового пользователя
export const registerUser = (username, email, password) => {
  const users = getUsers();
  
  if (users.find(u => u.username === username)) {
    throw new Error('Пользователь с таким именем уже существует');
  }
  
  if (users.find(u => u.email === email)) {
    throw new Error('Пользователь с такой почтой уже существует');
  }
  
  const newUser = {
    id: Date.now().toString(),
    username,
    email,
    password, // В реальном приложении нужно хешировать!
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  saveUsers(users);
  return { id: newUser.id, username: newUser.username, email: newUser.email };
};

// Войти в систему
export const loginUser = (username, password) => {
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    throw new Error('Неверное имя пользователя или пароль');
  }
  
  return { id: user.id, username: user.username, email: user.email };
};

// Получить все неологизмы
export const getNeologisms = () => {
  const neologisms = localStorage.getItem('neologisms');
  return neologisms ? JSON.parse(neologisms) : [];
};

// Сохранить неологизмы
export const saveNeologisms = (neologisms) => {
  localStorage.setItem('neologisms', JSON.stringify(neologisms));
};

// Добавить неологизм
export const addNeologism = (word, definition, example, category, userId, username) => {
  const neologisms = getNeologisms();
  
  const newNeologism = {
    id: Date.now().toString(),
    word,
    definition,
    example,
    category,
    userId,
    username,
    createdAt: new Date().toISOString()
  };
  
  neologisms.push(newNeologism);
  saveNeologisms(neologisms);
  return newNeologism;
};

// Получить неологизм по ID
export const getNeologismById = (id) => {
  const neologisms = getNeologisms();
  return neologisms.find(n => n.id === id);
};

// Обновить неологизм
export const updateNeologism = (id, word, definition, example, category) => {
  const neologisms = getNeologisms();
  const index = neologisms.findIndex(n => n.id === id);
  
  if (index === -1) {
    throw new Error('Неологизм не найден');
  }
  
  neologisms[index] = {
    ...neologisms[index],
    word,
    definition,
    example,
    category
  };
  
  saveNeologisms(neologisms);
  return neologisms[index];
};

// Удалить неологизм
export const deleteNeologism = (id) => {
  const neologisms = getNeologisms();
  const filtered = neologisms.filter(n => n.id !== id);
  saveNeologisms(filtered);
};

// Поиск неологизмов
export const searchNeologisms = (query, category) => {
  let neologisms = getNeologisms();
  
  if (query) {
    neologisms = neologisms.filter(n => 
      n.word.toLowerCase().includes(query.toLowerCase()) ||
      n.definition.toLowerCase().includes(query.toLowerCase())
    );
  }
  
  if (category) {
    neologisms = neologisms.filter(n => n.category === category);
  }
  
  return neologisms.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

// Получить все категории
export const getCategories = () => {
  const neologisms = getNeologisms();
  const categories = [...new Set(neologisms.map(n => n.category).filter(Boolean))];
  return categories.sort();
};
