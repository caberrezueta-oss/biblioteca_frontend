import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getBooks, createBook, updateBook, deleteBook, seedBooks } from '../services/api';
import type { Book, CreateBookData } from '../services/api';

export type Libro = Book;

interface LibrosContextType {
  libros: Libro[];
  loading: boolean;
  recargarLibros: () => Promise<void>;
  agregarLibro: (valores: CreateBookData) => Promise<void>;
  editarLibro: (id: number, valores: Partial<CreateBookData>) => Promise<void>;
  eliminarLibro: (id: number) => Promise<void>;
  poblarLibros: () => Promise<void>;
}

const LibrosContext = createContext<LibrosContextType | undefined>(undefined);

export const LibrosProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [loading, setLoading] = useState(true);

  const recargarLibros = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBooks();
      setLibros(data);
    } catch (error) {
      console.error('Error al cargar libros', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    recargarLibros();
  }, [recargarLibros]);

  const agregarLibro = async (valores: CreateBookData) => {
    await createBook(valores);
    await recargarLibros();
  };

  const editarLibro = async (id: number, valores: Partial<CreateBookData>) => {
    await updateBook(id, valores);
    await recargarLibros();
  };

  const eliminarLibro = async (id: number) => {
    await deleteBook(id);
    await recargarLibros();
  };

  const poblarLibros = async () => {
    await seedBooks();
    await recargarLibros();
  };

  return (
    <LibrosContext.Provider
      value={{ libros, loading, recargarLibros, agregarLibro, editarLibro, eliminarLibro, poblarLibros }}
    >
      {children}
    </LibrosContext.Provider>
  );
};

export const useLibros = () => {
  const context = useContext(LibrosContext);
  if (!context) throw new Error('useLibros debe usarse dentro de LibrosProvider');
  return context;
};