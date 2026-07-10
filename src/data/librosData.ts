export interface Libro {
  id: string;
  codigo: string;
  titulo: string;
  autor: string;
  editorial: string;
  genero: string;
  anio: number;
  precio: number;
  disponibilidad: 'Disponible' | 'Prestado';
}

// 📚 Lista inicial base
const listaBase: Libro[] = [
  { id: '1', codigo: 'LIB-001', titulo: 'Don Quijote de la Mancha', autor: 'Miguel de Cervantes', editorial: 'Castalia', genero: 'Novela', anio: 1605, precio: 25.50, disponibilidad: 'Disponible' },
  { id: '2', codigo: 'LIB-002', titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', editorial: 'Sudamericana', genero: 'Fantasía', anio: 1967, precio: 18.90, disponibilidad: 'Disponible' },
  { id: '3', codigo: 'LIB-003', titulo: 'El resplandor', autor: 'Stephen King', editorial: 'Doubleday', genero: 'Terror', anio: 1977, precio: 22.00, disponibilidad: 'Disponible' },
  { id: '4', codigo: 'LIB-004', titulo: '1984', autor: 'George Orwell', editorial: 'Secker & Warburg', genero: 'Ciencia Ficción', anio: 1949, precio: 14.99, disponibilidad: 'Disponible' },
  { id: '5', codigo: 'LIB-005', titulo: 'Ficciones', autor: 'Jorge Luis Borges', editorial: 'Sur', genero: 'Novela', anio: 1944, precio: 29.95, disponibilidad: 'Disponible' }
];

const generos = ['Novela', 'Fantasía', 'Terror', 'Ciencia Ficción', 'Poesía'];
const editoriales = ['Planeta', 'Alfaguara', 'Anagrama', 'Seix Barral', 'DeBolsillo'];

// 🔄 Auto-generamos del 6 al 100 de forma dinámica
for (let i = 6; i <= 100; i++) {
  listaBase.push({
    id: i.toString(),
    codigo: `LIB-${String(i).padStart(3, '0')}`,
    titulo: `Volumen de Literatura Avanzada ${i}`,
    autor: `Autor Reconocido Nro ${i}`,
    editorial: editoriales[i % editoriales.length],
    genero: generos[i % generos.length],
    anio: 1950 + (i % 75),
    precio: parseFloat((10 + (i * 0.45)).toFixed(2)),
    disponibilidad: 'Disponible'
  });
}

// 🌐 Variable global en memoria compartida
export let librosGlobales: Libro[] = [...listaBase];

export const actualizarLibrosGlobales = (nuevosLibros: Libro[]) => {
  librosGlobales = nuevosLibros;
};