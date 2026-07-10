import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------- Libros ----------

export interface Book {
  id: number;
  codigo: string;     
  titulo: string;
  autor: string;
  editorial: string;  
  genero: string;
  anioPublicacion: number;
  disponible: boolean;
}

export type CreateBookData = Omit<Book, 'id'>;

export const getBooks = async (): Promise<Book[]> => {
  const response = await api.get('/books');
  return response.data;
};

export const createBook = async (data: CreateBookData): Promise<Book> => {
  const response = await api.post('/books', data);
  return response.data;
};

export const updateBook = async (id: number, data: Partial<CreateBookData>): Promise<Book> => {
  const response = await api.patch(`/books/${id}`, data);
  return response.data;
};

export const deleteBook = async (id: number): Promise<void> => {
  await api.delete(`/books/${id}`);
};

// Petición para poblar los 100 libros de prueba
export const seedBooks = async (): Promise<{ mensaje: string; insertados: number }> => {
  const response = await api.get('/books/seed');
  return response.data;
};

// ---------- Préstamos ----------

export interface Loan {
  id: number;
  fechaPrestamo: string;
  fechaDevolucion: string | null;
  estado: 'active' | 'returned';
  documentoEntregado: string; 
  costoBase: number;          
  descuentoAplicado: number;  
  multaAcumulada: number;     
  user: { id: number; nombre: string; email: string; rol: string };
  book: { id: number; titulo: string; autor: string; codigo: string };
}

export interface CreateLoanData {
  userId: number;
  bookId: number;
  documentoEntregado: string; 
}

export const getLoans = async (): Promise<Loan[]> => {
  const response = await api.get('/loans');
  return response.data;
};

export const createLoan = async (data: CreateLoanData): Promise<Loan> => {
  const response = await api.post('/loans', data);
  return response.data;
};

export const returnLoan = async (id: number): Promise<Loan> => {
  const response = await api.patch(`/loans/${id}/return`);
  return response.data;
};

// ---------- Usuarios ----------

export interface AppUser {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export const getUsers = async (): Promise<AppUser[]> => {
  const response = await api.get('/users');
  return response.data;
};

export const updateUserRole = async (id: number, rol: string): Promise<AppUser> => {
  const response = await api.patch(`/users/${id}`, { rol });
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export default api;