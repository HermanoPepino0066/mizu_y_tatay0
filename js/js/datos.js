// Contenido del sitio. En la etapa 2 estos datos vendrán de la base de datos.
// Todo es de EJEMPLO: cámbienlo por lo suyo.
// Cajas que se pueden quitar, volver a poner y renombrar desde el panel
const CAJAS = {
  rincon: 'Nuestro rincón ✿',
  hello: '♡ HELLO! ♡', blinkies: 'Blinkies (frases parpadeantes)', recientes: 'Publicaciones recientes', galeria: 'Galería',
  stickers: 'Stickers', perfiles: 'Perfiles en la portada', menu: 'Menú', novedades: 'Novedades', favoritos: 'Favoritos', calendario: 'Calendario',
  todo: 'To do ✎', musica: 'Sonando ahora', mascota: 'Kumo ☁ nuestra mascota', suerte: 'Galleta de la suerte',
  links: 'Links', juego: 'Memorama pixel', amistad: 'Nuestra amistad ♡'
};

const DATOS = {
  rincon: [], // cositas sobre nosotras, con texto y GIFs
  frases: {}, // textos cambiados tocándolos en la página
  textos: {
    pestana: "Mizu & Tatay's Cloud Room", barra: 'mizu_y_tatay.html', kana: 'くものおへや ☆ ようこそ！', titulo: ["Mizu &", "Tatay's", 'Cloud Room'],
    bienvenida: 'Este es el espacio de Mizu y Tatay para guardar lo que nos gusta. Está en construcción, ¡explora con cariño!',
    blinkies: ['✿ best friends ✿', '♪ music lover', '☆ anime 4ever', '♡ since 2026'],
    botones: ['BEST FRIENDS', 'CAT LOVER', 'Y2K WEB', 'CLOUD ROOM', 'MUSIC ON'],
    pie: '© Mizu & Tatay', mascota: 'Kumo',
    suertes: ['Hoy te saldrá bien un dibujo.', 'Alguien piensa en ti ♡', 'Toma agua, como Mizu manda.', 'Un sticker nuevo se acerca.']
  },
  categorias: {
    rincon: ['Sobre Mizu', 'Sobre Tatay', 'Nosotras', 'Cosas que amamos', 'GIFs'],
    post: ['novedades', 'videojuegos', 'anime', 'música', 'dibujos', 'vida diaria'],
    favorito: ['Personajes', 'Anime', 'Videojuegos', 'Películas', 'Artistas']
  },
  nombres: {}, cajas: {}, cajasOcultas: [], colores: {},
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
