const $ = (s, base = document) => base.querySelector(s);
const $$ = (s, base = document) => [...base.querySelectorAll(s)];

// Guardado en este navegador (solo preferencias)
const memoria = {
  leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch { return defecto; } },
  guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch {} }
};

/* ---------- Pixel art ---------- */
const PIXELES = {
  corazon: ['.11.11.', '1221111', '1211111', '.11111.', '..111..', '...1...'],
  estrella: ['...1...', '..121..', '1112111', '.11111.', '..111..', '.11.11.'],
  flor: ['..111..', '.11111.', '1112111', '1122211', '1112111', '.11111.', '..111..'],
  gota: ['...1...', '..111..', '.11111.', '1121111', '1211111', '.11111.', '..111..'],
  gato: ['1.....1', '11...11', '1111111', '1211121', '1111111', '1132311', '.11111.'],
  nube: ['..111....', '.11111.1.', '111111111', '122111111', '.1111111.'],
  mono: ['11...11', '111.111', '1213121', '111.111', '11...11'],
  carpeta: ['111....', '1111111', '1222221', '1222221', '1111111'],
  papelera: ['..111..', '1111111', '.12121.', '.12121.', '.12121.', '.11111.'],
  carta: ['1111111', '1122211', '1212121', '1221221', '1111111'],
  nota: ['..1111.', '..1..1.', '..1..1.', '.11.11.', '111111.', '.1..1..'],
  llave: ['.111...', '1...1..', '1...111', '.111.11']
};
const COLORES = { corazon: '#ff7fb0', estrella: '#ffc94d', flor: '#ff93c2', gota: '#5fb8ef', gato: '#b59ae8', nube: '#8fcdf5', mono: '#ff8fab', carpeta: '#f3b84c', papelera: '#7fbfae', carta: '#ff9c80', nota: '#9c85e0', llave: '#e0a830' };
function pixel(nombre, tam = 32) {
  const filas = PIXELES[nombre];
  const cuadros = filas.flatMap((fila, y) => [...fila].map((c, x) =>
    c === '.' ? '' : `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${c === '1' ? COLORES[nombre] : c === '2' ? '#fff' : '#6b4a7a'}"/>`)).join('');
  return `<svg class="pixel" width="${tam}" height="${tam}" viewBox="0 0 ${filas[0].length} ${filas.length}" aria-hidden="true">${cuadros}</svg>`;
}

/* ---------- Utilidades ---------- */
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
const caja = (titulo, cuerpo, clase = '', id = '') => `<section class="caja ${clase}" data-caja="${id}"><h2>${titulo}</h2><div class="cuerpo">${cuerpo}</div></section>`;
const autor = a => a === 'ambas' ? 'Mizu ♡ Tatay' : DATOS.perfiles[a].nombre;
const lista = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
function avisar(titulo, html) { $('#aviso-titulo').textContent = titulo; $('#aviso-texto').innerHTML = html; $('#aviso').showModal(); }

/* ---------- Sonido y música ---------- */
let audio, sonidos = false, turno = null, pista = null, actual = 0;
function tono(midi, dur = 0.18, vol = 0.05) {
  audio ||= new AudioContext();
  if (!midi) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'square';
  o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  g.gain.setValueAtTime(vol, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + dur);
}
function callar() { clearInterval(turno); turno = null; pista?.pause(); pista = null; }
function detener() { callar(); pintarReproductores(); }
const sonando = () => Boolean(turno || pista);
function tocar(i = actual) {
  callar();
  if (!DATOS.canciones.length) return pintarReproductores();
  actual = (i + DATOS.canciones.length) % DATOS.canciones.length;
  const c = DATOS.canciones[actual];
  if (c.url) {
    pista = new Audio(c.url);
    pista.onended = () => tocar(actual + 1);
    pista.play().catch(() => { detener(); avisar('Ups', '<p>No se pudo reproducir la canción.</p>'); });
  } else {
    let paso = 0;
    const sonar = () => tono(c.notas[paso++ % c.notas.length], c.tempo / 1000);
    sonar();
    turno = setInterval(sonar, c.tempo);
  }
  pintarReproductores();
}
const nombreCancion = () => DATOS.canciones[actual]?.nombre || 'Sin canciones';
function pintarReproductores() {
  $$('.reproductor').forEach(r => {
    $('output', r).innerHTML = (sonando() ? '♫ ' : '') + nombreCancion();
    $('[data-play]', r).textContent = sonando() ? '❚❚' : '▶';
  });
}
function reproductor() {
  const r = el(`<div class="reproductor"><output></output>
    <div><button class="btn" data-ant aria-label="Anterior">⏮</button><button class="btn" data-play aria-label="Reproducir o pausar">▶</button><button class="btn" data-sig aria-label="Siguiente">⏭</button></div></div>`);
  $('[data-ant]', r).onclick = () => tocar(actual - 1);
  $('[data-sig]', r).onclick = () => tocar(actual + 1);
  $('[data-play]', r).onclick = () => sonando() ? detener() : tocar();
  $('output', r).innerHTML = nombreCancion();
  return r;
}

/* ---------- Componentes ---------- */
function perfil(id, largo = false) {
  const p = DATOS.perfiles[id];
  const foto = p.avatar ? `<img src="${p.avatar}" alt="Avatar de ${p.nombre}">` : pixel(p.icono, 88);
  return caja(`${p.nombre}.exe`, `<div class="avatar">${foto}</div>
    <p><b>Nombre:</b> ${p.nombre}<br><b>Edad:</b> ${p.edad}<br><b>Signo:</b> ${p.signo}<br><b>Mood:</b> ${p.animo}</p>
    <p class="texto">${p.bio}</p><p><b>Me gusta:</b> ${p.gustos.join(', ')}</p>
    ${largo ? `<p class="firma">${p.firma}</p>` : `<a class="btn" href="#blog/${id}">Mis entradas</a>`}`, id, largo ? '' : 'perfiles');
}
function entrada(p) {
  const formulario = API.activa ? `<form class="enviar" data-tipo="comentario" data-post="${p.id}">${camposMensaje}</form>` : '';
  return `<article class="post ${p.autor}"><h3>${p.titulo}</h3>
    <p class="meta">${String(p.fecha).split('-').reverse().join('/')} · ${autor(p.autor)} · #${p.categoria}</p>
    ${p.imagen ? `<img class="adjunta" src="${p.imagen}" alt="">` : ''}<p class="texto">${p.texto}</p>
    <details><summary>Comentarios (${p.comentarios.length})</summary>${p.comentarios.map(c => `<p><b>${c.quien}:</b> ${c.texto}</p>`).join('') || '<p>Sin comentarios todavía.</p>'}${formulario}</details></article>`;
}
const camposMensaje = `<input name="quien" maxlength="40" placeholder="Tu nombre" aria-label="Tu nombre" required>
  <textarea name="texto" maxlength="500" rows="2" placeholder="Tu mensaje" aria-label="Tu mensaje" required></textarea>
  <button class="btn">Enviar ♡</button><output></output>`;
function miniaturas(fotos = DATOS.galeria) {
  if (!fotos.length) return '<p>Todavía no hay fotos.</p>';
  return `<div class="galeria">${fotos.map(f => `<button class="foto" style="--c:${f.color || '#e2d8ff'}" data-i="${DATOS.galeria.indexOf(f)}">${f.img ? `<img src="${f.img}" alt="">` : pixel(f.icono, 52)}<span>${f.nombre}</span></button>`).join('')}</div>`;
}
function activarFotos(base) {
  $$('.foto', base).forEach(b => b.onclick = () => {
    const f = DATOS.galeria[b.dataset.i];
    avisar('Foto', `<div class="grande">${f.img ? `<img src="${f.img}" alt="">` : pixel(f.icono, 180)}</div><p><b>${f.nombre}</b></p><p>${f.descripcion || ''}</p>`);
    $('#aviso-titulo').innerHTML = f.nombre;
  });
}
function calendario() {
  const hoy = new Date(), año = hoy.getFullYear(), mes = hoy.getMonth();
  const vacios = (new Date(año, mes, 1).getDay() + 6) % 7, dias = new Date(año, mes + 1, 0).getDate();
  const celdas = [...'LMMJVSD'].map(d => `<b>${d}</b>`).join('') + '<span></span>'.repeat(vacios) +
    Array.from({ length: dias }, (_, i) => `<span class="${i + 1 === hoy.getDate() ? 'hoy' : ''}">${i + 1}</span>`).join('');
  return caja(hoy.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }), `<div class="calendario">${celdas}</div>`, '', 'calendario');
}
function mascota() {
  const m = el(caja(CAJAS.mascota, `<div class="pecera">${pixel('gato', 72)}</div><p class="dice">${DATOS.textos.mascota}: miau~</p>
    <div class="fila"><button class="btn" data-d="Ñam, ñam. ¡Gracias!">Comida</button><button class="btn" data-d="¡Otra vez, otra vez!">Jugar</button><button class="btn" data-d="Prrr... zzz">Mimos</button></div>`, '', 'mascota'));
  $$('[data-d]', m).forEach(b => b.onclick = () => {
    $('.dice', m).innerHTML = `${DATOS.textos.mascota}: ${b.dataset.d}`;
    const p = $('.pecera', m); p.classList.remove('salta'); void p.offsetWidth; p.classList.add('salta');
  });
  return m;
}
function juego() {
  const cartas = ['corazon', 'estrella', 'flor', 'gota', 'gato', 'mono'].flatMap(x => [x, x]).sort(() => Math.random() - 0.5);
  const j = el(caja('Memorama pixel', `<div class="memorama">${cartas.map(c => `<button class="btn" data-c="${c}" aria-label="Carta">?</button>`).join('')}</div><p class="dice">Encuentra las parejas.</p>`, '', 'juego'));
  let abiertas = [], logradas = 0;
  $$('[data-c]', j).forEach(b => b.onclick = () => {
    if (abiertas.length === 2 || b.dataset.ok || abiertas.includes(b)) return;
    b.innerHTML = pixel(b.dataset.c, 30); abiertas.push(b);
    if (abiertas.length < 2) return;
    const [a, c] = abiertas;
    if (a.dataset.c === c.dataset.c) {
      a.dataset.ok = c.dataset.ok = 1; abiertas = [];
      if (++logradas === 6) $('.dice', j).textContent = '¡Ganaste! ✿';
    } else setTimeout(() => { a.textContent = c.textContent = '?'; abiertas = []; }, 700);
  });
  return j;
}

/* ---------- Secciones (para agregar una nueva, sumen una entrada aquí) ---------- */
const SECCIONES = {
  home: { titulo: 'Home', icono: 'flor', crear() {
    const v = el(`<div class="portal">
      <div class="col izq">${perfil('mizu')}${rincon()}</div>
      <div class="col centro">
        ${caja(CAJAS.hello, `<p class="texto">${DATOS.textos.bienvenida}</p><img class="gif-hello" src="${DATOS.bienvenidaImg || 'img/hello.gif'}" alt="" style="display:block;max-width:100%;max-height:260px;margin:8px auto">`, '', 'hello')}
        <div class="blinkies" data-caja="blinkies">${DATOS.textos.blinkies.map(t => `<span>${t}</span>`).join('')}</div>
        ${caja(CAJAS.recientes, DATOS.posts.slice(0, 3).map(entrada).join('') || '<p>Aún no hay entradas.</p>', '', 'recientes')}
        ${caja(CAJAS.galeria, miniaturas(DATOS.galeria.slice(0, 6)) + '<a class="btn" href="#gallery">Ver todo</a>', '', 'galeria')}
        ${DATOS.stickers.length ? `<div class="stickers" data-caja="stickers">${DATOS.stickers.map(u => `<img src="${u}" alt="Sticker">`).join('')}</div>` : ''}
      </div>
      <div class="col der">${perfil('tatay')}
        ${caja('Menú', `<div class="menu">${visibles().filter(([id]) => id !== 'home').map(([id, s]) => `<a class="btn" href="#${id}">${pixel(s.icono, 18)} ${titulo(id)}</a>`).join('')}</div>`, '', 'menu')}
        ${caja(CAJAS.novedades, lista(DATOS.novedades), '', 'novedades')}
        ${caja(CAJAS.favoritos, lista(Object.values(DATOS.favoritos)[0] || []), '', 'favoritos')}
      </div>
      <div class="widgets">${calendario()}${caja(CAJAS.todo, DATOS.pendientes.map(t => `<label><input type="checkbox"> ${t}</label>`).join(''), '', 'todo')}${caja(CAJAS.musica, '', '', 'musica')}</div>
    </div>`);
    const w = $('.widgets', v);
    $('[data-caja=musica] .cuerpo', w).append(reproductor());
    w.append(mascota());
    const marcas = memoria.leer('pendientes', []);
    $$('input', w).forEach((c, i) => { c.checked = !!marcas[i]; c.onchange = () => { marcas[i] = c.checked; memoria.guardar('pendientes', marcas); }; });
    activarFotos(v);
    return v;
  } },
  blog: { titulo: 'Blog', icono: 'carta', crear(filtro = 'todas') {
    const v = el(`<div class="pagina">${caja(titulo('blog'), `<div class="fila">${[['todas','Todas'],['mizu',DATOS.perfiles.mizu.nombre],['tatay',DATOS.perfiles.tatay.nombre],['ambas','Juntas']].map(([id, n]) => `<button class="btn" data-f="${id}">${n}</button>`).join('')}</div><div class="posts"></div>`)}</div>`);
    const filtrar = f => {
      const posts = DATOS.posts.filter(p => f === 'todas' || p.autor === f);
      $('.posts', v).innerHTML = posts.map(entrada).join('') || '<p>Aún no hay entradas.</p>';
      $$('[data-f]', v).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
    };
    $$('[data-f]', v).forEach(b => b.onclick = () => filtrar(b.dataset.f));
    filtrar(filtro);
    return v;
  } },
  about: { titulo: 'About us', icono: 'corazon', crear: () => el(`<div class="pagina dos">${perfil('mizu', true)}${perfil('tatay', true)}${caja(CAJAS.amistad, `<p class="texto">${DATOS.amistad}</p>`, 'ancha', 'amistad')}${rincon('ancha')}</div>`) },
  gallery: { titulo: 'Gallery', icono: 'carpeta', crear() {
    const albumes = [...new Set(DATOS.galeria.map(f => f.album || 'Álbum compartido'))];
    const v = el(`<div class="pagina">${albumes.map(a => caja(a, miniaturas(DATOS.galeria.filter(f => (f.album || 'Álbum compartido') === a)))).join('') || caja('Álbum compartido', miniaturas([]))}</div>`);
    activarFotos(v); return v;
  } },
  favourites: { titulo: 'Favourites', icono: 'estrella', crear: () => el(`<div class="pagina dos">${Object.entries(DATOS.favoritos).map(([t, i]) => caja(t, lista(i))).join('')}</div>`) },
  guestbook: { titulo: 'Guestbook', icono: 'mono', crear: () => el(`<div class="pagina">${caja(titulo('guestbook'),
    (DATOS.guestbook.map(m => `<article class="post"><b>${m.quien}</b><p class="texto">${m.texto}</p></article>`).join('') || '<p>Todavía no hay mensajes.</p>') +
    (API.activa ? `<form class="enviar" data-tipo="guestbook">${camposMensaje}</form><p class="nota">Los mensajes aparecen cuando Mizu o Tatay los aprueban.</p>`
                : '<p class="nota">Para recibir mensajes reales falta conectar la base de datos (ver CONFIGURAR.md).</p>'))}</div>`) },
  music: { titulo: 'Music', icono: 'nota', crear() {
    const v = el(`<div class="pagina">${caja('Reproductor', `<div class="hueco"></div><ol>${DATOS.canciones.map((c, i) => `<li><button class="btn" data-i="${i}">▶ ${c.nombre}</button></li>`).join('')}</ol>`)}</div>`);
    $('.hueco', v).append(reproductor());
    $$('[data-i]', v).forEach(b => b.onclick = () => tocar(+b.dataset.i));
    return v;
  } },
  extras: { titulo: 'Extras', icono: 'gato', crear() {
    const v = el(`<div class="pagina dos">${caja(CAJAS.suerte, '<button class="btn" data-suerte>Abrir galleta</button><p class="dice"></p>', '', 'suerte')}${caja(CAJAS.links, lista(DATOS.enlaces.map(e => `<a href="${e.url}" target="_blank" rel="noopener">${e.nombre}</a>`)), '', 'links')}</div>`);
    const frases = DATOS.textos.suertes;
    $('[data-suerte]', v).onclick = () => $('.dice', v).innerHTML = frases[Math.random() * frases.length | 0] || '';
    v.append(juego(), mascota());
    return v;
  } },
  desktop: { titulo: 'Desktop', icono: 'nube' },
  admin: { titulo: 'Admin', icono: 'llave', crear: pestana => crearPanel(pestana) }
};

// Nombre de una sección (se puede cambiar desde el panel)
const rincon = (clase = '') => caja(CAJAS.rincon, DATOS.rincon.map(r => `<article class="rincon-item">
  ${r.categoria ? `<small>✿ ${r.categoria}</small>` : ''}${r.titulo ? `<h3>${r.titulo}</h3>` : ''}
  ${r.imagen ? `<img src="${r.imagen}" alt="${r.titulo || ''}">` : ''}${r.texto ? `<p class="texto">${r.texto}</p>` : ''}</article>`).join('')
  || '<p>Pronto habrá cositas sobre nosotras ♡</p>', clase, 'rincon');
const titulo = id => DATOS.nombres[id] || SECCIONES[id].titulo;
// Botones ✎ para las administradoras: cada uno abre la parte del panel que edita ese cuadro
const EDITAR = {
  rincon: 'rincon', hello: 'textos', blinkies: 'textos', mascota: 'textos', suerte: 'textos', perfiles: 'perfiles', recientes: 'post', galeria: 'foto',
  stickers: 'sticker', menu: 'secciones', novedades: 'ajustes', todo: 'ajustes', amistad: 'ajustes', favoritos: 'favorito',
  musica: 'cancion', links: 'enlace'
};
const EDITAR_PAGINA = { blog: 'post', gallery: 'foto', favourites: 'favorito', guestbook: 'mensajes', music: 'cancion', about: 'perfiles' };
const lapiz = (pestana, texto = '✎ Editar', quien) => {
  const b = el(`<button type="button" class="btn lapiz">${texto}</button>`);
  b.onclick = () => ventanaEditar(pestana, quien);
  return b;
};

// Quita o renombra cajas según lo elegido en el panel
function aplicarCajas(vista, seccion) {
  const admin = Boolean(API.sesion?.nombre);
  $$('[data-caja]', vista).forEach(c => {
    const id = c.dataset.caja;
    if (DATOS.cajasOcultas.includes(id)) return c.remove();
    const h = $('h2', c);
    if (h && DATOS.cajas[id] && id !== 'perfiles') h.innerHTML = DATOS.cajas[id];
    if (admin && EDITAR[id]) ($('.cuerpo', c) || c).append(lapiz(EDITAR[id], '✎ Editar', ['mizu', 'tatay'].find(q => c.classList.contains(q))));
  });
  if (admin && EDITAR_PAGINA[seccion]) vista.prepend(lapiz(EDITAR_PAGINA[seccion], '✎ Editar esta sección'));
  return vista;
}

/* ---------- Escritorio ---------- */
let capa = 10;
function abrirVentana(id) {
  const s = SECCIONES[id];
  let v = $(`#ventanas [data-id="${id}"]`);
  if (!v) {
    const n = $$('#ventanas .ventana').length;
    v = el(`<div class="ventana" data-id="${id}" style="left:${120 + n * 28}px;top:${24 + n * 24}px">
      <div class="barra-titulo"><span>${titulo(id)}</span><span><button aria-label="Minimizar">_</button><button aria-label="Cerrar">×</button></span></div><div class="contenido"></div></div>`);
    $('.contenido', v).append(id === 'papelera' ? el('<p>La papelera está limpia ✨<br>Solo quedan migas de galleta.</p>') : aplicarCajas(s.crear(), id));
    const boton = el(`<button class="btn" data-id="${id}">${titulo(id)}</button>`);
    boton.onclick = () => { v.hidden = false; v.style.zIndex = ++capa; };
    const [min, cerrar] = $$('.barra-titulo button', v);
    min.onclick = () => v.hidden = true;
    cerrar.onclick = () => { v.remove(); boton.remove(); };
    v.addEventListener('pointerdown', () => v.style.zIndex = ++capa);
    arrastrar(v, $('.barra-titulo', v));
    $('#ventanas').append(v); $('#tareas').append(boton);
  }
  v.hidden = false; v.style.zIndex = ++capa;
}
function arrastrar(v, asa) {
  asa.onpointerdown = e => {
    if (e.target.tagName === 'BUTTON' || innerWidth < 700) return;
    const dx = e.clientX - v.offsetLeft, dy = e.clientY - v.offsetTop;
    asa.setPointerCapture(e.pointerId);
    asa.onpointermove = m => {
      v.style.left = Math.min(innerWidth - 60, Math.max(0, m.clientX - dx)) + 'px';
      v.style.top = Math.min(innerHeight - 70, Math.max(0, m.clientY - dy)) + 'px';
    };
    asa.onpointerup = () => asa.onpointermove = null;
  };
}
SECCIONES.papelera = { titulo: 'Papelera', icono: 'papelera', oculta: true };
const FONDOS = ['url("../img/fondo.webp") center / cover', 'linear-gradient(#bfe6ff, #d9f7e6)', 'radial-gradient(#fff 3px, transparent 4px) 0 0 / 30px 30px, #ffc9de', 'linear-gradient(135deg, #d9ccff, #ffd6c2)'];
let fondo = memoria.leer('fondo', 0);
const ponerFondo = () => {
  const e = $('#escritorio');
  e.dataset.fondo = fondo;
  e.style.backgroundImage = fondo === 0 && DATOS.fondoEscritorio ? `url("${DATOS.fondoEscritorio}")` : '';
};
function prepararEscritorio() {
  const entradas = [...visibles().filter(([id]) => id !== 'desktop'), ['papelera', SECCIONES.papelera]];
  $('#iconos').innerHTML = entradas.map(([id, s]) => `<button data-abrir="${id}">${pixel(s.icono, 40)}<span>${titulo(id)}</span></button>`).join('');
  $('#menu-inicio').innerHTML = entradas.map(([id, s]) => `<button data-abrir="${id}">${pixel(s.icono, 20)} ${titulo(id)}</button>`).join('') +
    '<button id="cambiar-fondo">🖼 Cambiar fondo</button><a href="#home">⏻ Volver al sitio</a>';
  const menu = v => { $('#menu-inicio').hidden = !v; $('#inicio').setAttribute('aria-expanded', v); };
  $$('[data-abrir]').forEach(b => b.onclick = () => { abrirVentana(b.dataset.abrir); menu(false); });
  $('#inicio').onclick = () => menu($('#menu-inicio').hidden);
  $('#cambiar-fondo').onclick = () => { fondo = (fondo + 1) % FONDOS.length; memoria.guardar('fondo', fondo); ponerFondo(); };
  ponerFondo();
}

/* ---------- Navegación ---------- */
const visibles = () => Object.entries(SECCIONES).filter(([id, s]) => !s.oculta && (['home', 'admin'].includes(id) || !DATOS.ocultas.includes(id)));
function navegar() {
  let [id, filtro] = location.hash.slice(1).split('/');
  if (!visibles().some(([v]) => v === id)) id = 'home';
  const escritorio = id === 'desktop';
  $('#sitio').hidden = escritorio;
  $('#escritorio').hidden = !escritorio;
  $$('#pestanas a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id));
  if (!escritorio) { $('#vista').replaceChildren(aplicarCajas(SECCIONES[id].crear(filtro), id)); pintarReproductores(); }
  $$('.lapiz-marco').forEach(b => b.remove());
  if (API.sesion?.nombre && id !== 'admin') for (const [donde, texto] of [['.banner', '✎ Editar título'], ['footer', '✎ Editar pie']]) {
    const b = lapiz('textos', texto);
    b.classList.add('lapiz-marco');
    $(donde).append(b);
  }
  scrollTo(0, 0);
}

/* ---------- Datos compartidos ---------- */
const EJEMPLO = structuredClone(DATOS);
// Todo texto que viene de la base se escapa antes de mostrarse
const limpiar = v => typeof v === 'string' ? v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
  : Array.isArray(v) ? v.map(limpiar)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limpiar(x)])) : v;
const segura = u => typeof u === 'string' && /^https:\/\/[^\s"'<>()\\]+$/.test(u) ? u : '';

async function cargar() {
  if (!API.activa) return;
  const [filas, mensajes] = await Promise.all([
    API.filas('contenido', 'select=*&publicado=eq.true&order=creado.desc', { publico: true }),
    API.filas('mensajes', 'select=*&aprobado=eq.true&order=creado.asc', { publico: true })
  ]);
  const de = tipo => filas.filter(f => f.tipo === tipo).map(f => ({ ...limpiar(f.datos), id: limpiar(f.id), crudo: f.datos }));
  const msj = limpiar(mensajes);
  Object.assign(DATOS, structuredClone(EJEMPLO), { novedades: [], pendientes: [] });
  DATOS.posts = de('post').map(p => ({ ...p, imagen: segura(p.crudo.imagen), autor: ['mizu', 'tatay'].includes(p.autor) ? p.autor : 'ambas',
    comentarios: msj.filter(m => m.tipo === 'comentario' && m.post_id === p.id) })).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  DATOS.rincon = de('rincon').map(r => ({ ...r, imagen: segura(r.crudo.imagen) }));
  DATOS.galeria = de('foto').map(f => ({ ...f, img: segura(f.crudo.img), color: '#e2d8ff' }));
  DATOS.guestbook = msj.filter(m => m.tipo === 'guestbook').reverse();
  for (const p of de('perfil')) {
    const id = p.id.replace('perfil-', '');
    if (!DATOS.perfiles[id]) continue;
    const gustos = Array.isArray(p.gustos) ? p.gustos : [];
    DATOS.perfiles[id] = { ...DATOS.perfiles[id], ...p, gustos, nombre: p.apodo || DATOS.perfiles[id].nombre, icono: DATOS.perfiles[id].icono, avatar: segura(p.crudo.avatar) };
  }
  const a = de('ajustes')[0];
  if (a) {
    if (a.saludos) DATOS.saludos = a.saludos.length ? a.saludos : [''];
    DATOS.novedades = a.novedades || [];
    DATOS.pendientes = a.pendientes || [];
    if (a.amistad) DATOS.amistad = a.amistad;
    DATOS.ocultas = a.ocultas || [];
    DATOS.banner = segura(a.crudo.banner);
    DATOS.bienvenidaImg = segura(a.crudo.bienvenidaImg);
    DATOS.icono = segura(a.crudo.icono);
    DATOS.fondo = segura(a.crudo.fondo);
    DATOS.fondoEscritorio = segura(a.crudo.fondoEscritorio);
  }
  const uno = id => filas.find(f => f.id === id);
  const textos = limpiar(uno('textos')?.datos || {});
  for (const k of Object.keys(EJEMPLO.textos)) {
    if (Array.isArray(textos[k])) DATOS.textos[k] = textos[k];
    else if (textos[k]) DATOS.textos[k] = textos[k];
  }
  const cat = limpiar(uno('categorias')?.datos || {});
  for (const k of ['post', 'favorito', 'rincon']) if (cat[k]) DATOS.categorias[k] = cat[k];
  const sec = limpiar(uno('secciones')?.datos || {});
  DATOS.nombres = sec.nombres || {};
  DATOS.cajas = sec.cajas || {};
  DATOS.cajasOcultas = sec.cajasOcultas || [];
  if (sec.ocultas) DATOS.ocultas = sec.ocultas;
  const colores = uno('colores')?.datos || {};
  DATOS.colores = Object.fromEntries(Object.entries(colores).filter(([, v]) => /^#[0-9a-f]{6}$/i.test(v)));
  const fav = de('favorito');
  DATOS.favoritos = Object.fromEntries(DATOS.categorias.favorito.map(k => [k, fav.filter(f => f.categoria === k).map(f => f.nombre)]));
  const quitados = uno('quitados')?.datos || {};
  DATOS.frases = uno('frases')?.datos.mapa || {};
  DATOS.stickers = de('sticker').map(x => segura(x.crudo.img)).filter(Boolean);
  DATOS.enlaces = [...EJEMPLO.enlaces.filter(e => !quitados.enlaces?.includes(e.nombre)), ...de('enlace').map(x => ({ nombre: x.nombre, url: segura(x.crudo.url) })).filter(x => x.url)];
  DATOS.canciones = [...EJEMPLO.canciones.filter(c => !quitados.canciones?.includes(c.nombre)), ...de('cancion').map(c => ({ nombre: c.nombre, url: segura(c.crudo.url) })).filter(c => c.url)];
  const fechas = filas.map(f => f.actualizado).sort();
  if (fechas.length) DATOS.actualizado = new Date(fechas.at(-1)).toLocaleDateString('es-MX');
}

// Aplica los datos a lo que está fuera de la vista actual
function pintarMarco() {
  $('#pestanas').innerHTML = visibles().map(([id, s]) => `<a href="#${id}">${pixel(s.icono, 16)} ${titulo(id)}</a>`).join('');
  $('#saludo').innerHTML = DATOS.saludos[Math.random() * DATOS.saludos.length | 0];
  $('#actualizado').innerHTML = DATOS.actualizado;
  $('.banner').style.backgroundImage = DATOS.banner ? `url("${DATOS.banner}")` : '';
  if (DATOS.fondo) document.documentElement.style.setProperty('--fondo-sitio', `url("${DATOS.fondo}")`);
  else document.documentElement.style.removeProperty('--fondo-sitio');
  actual = 0;
  const t = DATOS.textos;
  $('#barra-nombre').innerHTML = t.barra;
  $('#kana').innerHTML = t.kana;
  $('#titulo').innerHTML = t.titulo.join('<br>');
  const caja = el('<textarea></textarea>');
  caja.innerHTML = t.pestana; // convierte &amp; de nuevo en &
  document.title = caja.value;
  const icono = $('#icono-pestana');
  icono.dataset.original ||= icono.href;
  icono.href = DATOS.icono || icono.dataset.original;
  $('#pie').innerHTML = t.pie;
  $('#botones88').innerHTML = t.botones.map((x, i) => `<span>${pixel(['flor', 'gato', 'estrella', 'nube', 'nota'][i % 5], 16)}${x}</span>`).join('');
  for (const c of ['rosa', 'rosa-f', 'cielo', 'menta', 'mantequilla', 'lavanda', 'crema', 'tinta']) {
    if (DATOS.colores[c]) document.documentElement.style.setProperty('--' + c, DATOS.colores[c]);
    else document.documentElement.style.removeProperty('--' + c);
  }
  prepararEscritorio();
}

// Comentarios y guestbook
document.addEventListener('submit', async e => {
  const f = e.target.closest('form.enviar');
  if (!f) return;
  e.preventDefault();
  const aviso = $('output', f), boton = $('button', f);
  boton.disabled = true; aviso.textContent = 'Enviando…';
  try {
    await API.pedir('/rest/v1/mensajes', { metodo: 'POST', publico: true, cuerpo: {
      tipo: f.dataset.tipo, post_id: f.dataset.post || null, quien: f.elements.quien.value.trim(), texto: f.elements.texto.value.trim() } });
    f.reset(); aviso.textContent = '¡Enviado! Aparecerá cuando lo aprueben ♡';
  } catch { aviso.textContent = 'No se pudo enviar. Inténtalo más tarde.'; }
  boton.disabled = false;
});

/* ---------- Arranque ---------- */
async function contarVisitas() {
  if (API.activa) {
    try {
      const n = await API.pedir('/rest/v1/rpc/sumar_visita', { metodo: 'POST', publico: true, cuerpo: {} });
      $('#visitas-texto').textContent = 'Visitas a la página:';
      $('#visitas').textContent = String(n).padStart(5, '0');
      return;
    } catch {}
  }
  const n = memoria.leer('visitas', 0) + 1;
  memoria.guardar('visitas', n);
  $('#visitas').textContent = String(n).padStart(5, '0');
}
$('#sonido').onclick = e => { sonidos = !sonidos; e.target.textContent = `♪ Sonidos: ${sonidos ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', sonidos); };
$('#cursor').onclick = e => { const si = document.body.classList.toggle('cursor-kawaii'); e.target.textContent = `✧ Cursor kawaii: ${si ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', si); };
document.addEventListener('click', e => { if (sonidos && e.target.closest('button, a')) tono(84, 0.08); });
const reloj = () => $$('.reloj').forEach(r => r.textContent = new Date().toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
reloj(); setInterval(reloj, 1000);
addEventListener('hashchange', navegar);
(async () => {
  try { await cargar(); }
  catch { avisar('Sin conexión', '<p>No se pudo cargar el contenido. Lo que ves es de ejemplo.</p>'); }
  pintarMarco(); navegar(); contarVisitas();
  EDITOR.aplicar(); EDITOR.revisar();
})();
