// Contenido del sitio. En la etapa 2 estos datos vendrán de la base de datos.
// Todo es de EJEMPLO: cámbienlo por lo suyo.
const DATOS = {
  ocultas: [],
  stickers: [],
  enlaces: [{ nombre: 'Neocities', url: 'https://neocities.org' }],
  actualizado: '29/12/2026',
  saludos: [
    '¡Bienvenidx a nuestro rinconcito!',
    'Toma una nube y quédate un ratito ☁',
    'Hoy es un buen día para decorar Internet ✿',
    'Cuidado: exceso de moños detectado.'
  ],
  perfiles: {
    mizu:  { nombre: 'Mizu', icono: 'gota', animo: 'con sueño y soda', bio: 'Escribe aquí quién es Mizu.', gustos: ['videojuegos', 'música', 'dibujar'], signo: '?', edad: '?', firma: '~ Mizu ≋' },
    tatay: { nombre: 'Tatay', icono: 'flor', animo: 'inspirada', bio: 'Escribe aquí quién es Tatay.', gustos: ['anime', 'fotos', 'coleccionar'], signo: '?', edad: '?', firma: '~ Tatay ✿' }
  },
  amistad: 'Cuenten aquí cómo se conocieron y su recuerdo favorito juntas.',
  posts: [
    { titulo: '¡Abrimos nuestra página!', fecha: '2026-12-29', autor: 'ambas', categoria: 'novedades', texto: 'Ejemplo de entrada compartida. Aquí contaremos cosas de nuestra vida, dibujos, juegos y más.', comentarios: [] },
    { titulo: 'Lo que estoy jugando', fecha: '2026-12-28', autor: 'mizu', categoria: 'videojuegos', texto: 'Ejemplo de entrada de Mizu.', comentarios: [{ quien: 'Tatay', texto: 'Comentario de ejemplo ♡' }] },
    { titulo: 'Mi lista de series', fecha: '2026-12-27', autor: 'tatay', categoria: 'anime', texto: 'Ejemplo de entrada de Tatay.', comentarios: [] }
  ],
  galeria: [
    { icono: 'flor', nombre: 'Primavera', color: '#ffd9e8' },
    { icono: 'gato', nombre: 'Gatito', color: '#fff1b8' },
    { icono: 'estrella', nombre: 'Noche', color: '#d9ccff' },
    { icono: 'corazon', nombre: 'Recuerdo', color: '#ffd6c2' },
    { icono: 'nube', nombre: 'Cielo', color: '#cdeaff' },
    { icono: 'mono', nombre: 'Moños', color: '#cff3dd' }
  ],
  favoritos: {
    'Personajes': ['Personaje favorito de Mizu', 'Personaje favorito de Tatay'],
    'Anime': ['Agreguen un anime'], 'Videojuegos': ['Agreguen un juego'],
    'Películas': ['Agreguen una película'], 'Artistas': ['Agreguen un artista']
  },
  guestbook: [
    { quien: 'Visitante de ejemplo', texto: '¡Qué bonita página! ☆' },
    { quien: 'Otra visita de ejemplo', texto: 'Me llevo un moño de recuerdo.' }
  ],
  // Melodías originales hechas con el navegador (no son archivos de audio)
  canciones: [
    { nombre: 'Nube de fresa', tempo: 220, notas: [72,76,79,76,81,79,76,74,72,74,76,79,74,0] },
    { nombre: 'Lluvia menta', tempo: 300, notas: [69,72,76,74,72,69,67,69,72,0,71,67] },
    { nombre: 'Estrella pixel', tempo: 170, notas: [67,71,74,79,78,74,71,74,76,72,69,72] }
  ],
  novedades: ['29/12: ¡nació la Cloud Room!', 'Pronto: publicar desde el panel.'],
  pendientes: ['Elegir nuestros avatares', 'Escribir los perfiles', 'Subir la primera foto']
};
