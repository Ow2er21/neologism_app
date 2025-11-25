import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { db, auth } from '../config/firebase';

// ==================== ПОЛЬЗОВАТЕЛИ ====================

// Регистрация нового пользователя
export const registerUser = async (username, email, password) => {
  try {
    // Проверяем, существует ли пользователь с таким username
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      throw new Error('Пользователь с таким именем уже существует');
    }

    // Создаем пользователя в Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Сохраняем дополнительную информацию в Firestore
    await addDoc(collection(db, 'users'), {
      uid: user.uid,
      username,
      email,
      createdAt: serverTimestamp()
    });

    return {
      id: user.uid,
      username,
      email
    };
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('Пользователь с такой почтой уже существует');
    }
    throw error;
  }
};

// Вход в систему
export const loginUser = async (username, password) => {
  try {
    // Находим email по username
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('Неверное имя пользователя или пароль');
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    // Входим через Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, userData.email, password);

    return {
      id: userCredential.user.uid,
      username: userData.username,
      email: userData.email
    };
  } catch (error) {
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
      throw new Error('Неверное имя пользователя или пароль');
    }
    throw error;
  }
};

// Выход из системы
export const logoutUser = async () => {
  await firebaseSignOut(auth);
};

// ==================== НЕОЛОГИЗМЫ ====================

// Получить все неологизмы
export const getNeologisms = async () => {
  try {
    const neologismsRef = collection(db, 'neologisms');
    const querySnapshot = await getDocs(neologismsRef);

    const neologisms = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString()
    }));

    // Сортируем на клиентской стороне
    return neologisms.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error('Ошибка при получении неологизмов:', error);
    return [];
  }
};

// Добавить неологизм
export const addNeologism = async (word, definition, example, category, userId, username) => {
  try {
    const docRef = await addDoc(collection(db, 'neologisms'), {
      word,
      definition,
      example,
      category,
      userId,
      username,
      createdAt: serverTimestamp()
    });

    // Получаем созданный документ
    const docSnap = await getDoc(docRef);

    return {
      id: docRef.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate().toISOString() || new Date().toISOString()
    };
  } catch (error) {
    console.error('Ошибка при добавлении неологизма:', error);
    throw error;
  }
};

// Получить неологизм по ID
export const getNeologismById = async (id) => {
  try {
    const docRef = doc(db, 'neologisms', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate().toISOString() || new Date().toISOString()
      };
    }
    return null;
  } catch (error) {
    console.error('Ошибка при получении неологизма:', error);
    return null;
  }
};

// Обновить неологизм
export const updateNeologism = async (id, word, definition, example, category) => {
  try {
    const docRef = doc(db, 'neologisms', id);

    await updateDoc(docRef, {
      word,
      definition,
      example,
      category
    });

    // Получаем обновленный документ
    const docSnap = await getDoc(docRef);

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate().toISOString() || new Date().toISOString()
    };
  } catch (error) {
    console.error('Ошибка при обновлении неологизма:', error);
    throw new Error('Неологизм не найден');
  }
};

// Удалить неологизм
export const deleteNeologism = async (id) => {
  try {
    const docRef = doc(db, 'neologisms', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Ошибка при удалении неологизма:', error);
    throw error;
  }
};

// Поиск неологизмов
export const searchNeologisms = async (searchQuery, categoryFilter) => {
  try {
    let neologisms = await getNeologisms();

    // Фильтрация по поисковому запросу
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      neologisms = neologisms.filter(n =>
        n.word.toLowerCase().includes(lowerQuery) ||
        n.definition.toLowerCase().includes(lowerQuery)
      );
    }

    // Фильтрация по категории
    if (categoryFilter) {
      neologisms = neologisms.filter(n => n.category === categoryFilter);
    }

    return neologisms;
  } catch (error) {
    console.error('Ошибка при поиске неологизмов:', error);
    return [];
  }
};

// Получить все категории
export const getCategories = async () => {
  try {
    const neologisms = await getNeologisms();
    const categories = [...new Set(neologisms.map(n => n.category).filter(Boolean))];
    return categories.sort();
  } catch (error) {
    console.error('Ошибка при получении категорий:', error);
    return [];
  }
};
