// Panel de administración. Los permisos reales los aplica la base de datos (sql/supabase.sql).

// Campos de cada tipo de contenido. Para agregar uno nuevo, sumar una entrada aquí.
const TIPOS = {
  post: { nombre: 'Publicaciones', borrador: true, campos: [
    ['titulo', 'Título', 'texto'], ['texto', 'Texto', 'largo'], ['fecha', 'Fecha', 'fecha'],
    ['autor', 'Firma', 'opciones', () => [['mizu', DATOS.perfiles.mizu.nombre], ['tatay', DATOS.perfiles.tatay.nombre], ['ambas', 'Las dos']]],
    ['categoria', 'Categoría (elige o escribe una nueva)', 'sugerencias', () => DATOS.categorias.post], ['imagen', 'Imagen', 'imagen']] },
  rincon: { nombre: 'Rincón', campos: [['titulo', 'Título', 'texto'],
    ['categoria', 'Categoría (elige o escribe una nueva)', 'sugerencias', () => DATOS.categorias.rincon],
    ['texto', 'Texto', 'largo'], ['imagen', 'Imagen o GIF', 'imagen']] },
  foto: { nombre: 'Galería', campos: [['img', 'Foto', 'imagen'], ['nombre', 'Título', 'texto'], ['album', 'Álbum', 'texto'], ['descripcion', 'Descripción', 'largo']] },
  favorito: { nombre: 'Favoritos', campos: [['nombre', 'Nombre', 'texto'],
    ['categoria', 'Categoría', 'opciones', () => DATOS.categorias.favorito.map(x => [x, x])]] },
  cancion: { nombre: 'Música', campos: [['nombre', 'Canción', 'texto'], ['url', 'Archivo de audio (MP3, M4A, OGG o WAV, máx. 50 MB)', 'audio']] },
  sticker: { nombre: 'Stickers', campos: [['nombre', 'Nombre', 'texto'], ['img', 'Imagen o GIF', 'imagen']] },
  enlace: { nombre: 'Enlaces', campos: [['nombre', 'Nombre', 'texto'], ['url', 'Dirección (https://…)', 'texto']] }
};
const PERFIL = [['apodo', 'Nombre que se muestra', 'texto'], ['avatar', 'Avatar', 'imagen'], ['bio', 'Descripción', 'largo'], ['gustos', 'Gustos (uno por línea)', 'lineas'],
  ['edad', 'Edad', 'texto'], ['signo', 'Signo', 'texto'], ['animo', 'Mood', 'texto'], ['firma', 'Firma', 'texto']];
const AJUSTES = [['bienvenidaImg', 'Imagen o GIF del cuadro HELLO', 'imagen'], ['icono', 'Icono de la pestaña del navegador (imagen cuadrada)', 'imagen'], ['banner', 'Banner', 'imagen'], ['fondo', 'Fondo del sitio', 'imagen'], ['fondoEscritorio', 'Fondo del escritorio', 'imagen'],
  ['saludos', 'Saludos (uno por línea)', 'lineas'], ['novedades', 'Novedades (una por línea)', 'lineas'], ['pendientes', 'Lista To do (una por línea)', 'lineas'],
  ['amistad', 'Nuestra amistad', 'largo']];
const TEXTOS = [['pestana', 'Nombre en la pestaña del navegador', 'texto'], ['titulo', 'Título grande (una línea por renglón)', 'lineas'], ['kana', 'Frase sobre el título', 'texto'], ['barra', 'Nombre en la barra de la ventana', 'texto'],
  ['bienvenida', 'Texto de bienvenida', 'largo'], ['blinkies', 'Blinkies (uno por línea)', 'lineas'], ['botones', 'Botoncitos del pie (uno por línea)', 'lineas'],
  ['pie', 'Firma del pie', 'texto'], ['mascota', 'Nombre de la mascota', 'texto'], ['suertes', 'Frases de la galleta (una por línea)', 'lineas']];
const CATEGORIAS = [['rincon', 'Categorías del rincón (una por línea)', 'lineas'], ['post', 'Categorías de publicaciones (una por línea)', 'lineas'], ['favorito', 'Categorías de favoritos (una por línea)', 'lineas']];
const COLORES_SITIO = [['rosa', 'Rosa', '#ffc4dc'], ['rosa-f', 'Rosa fuerte', '#e8649c'], ['cielo', 'Celeste', '#c5e8ff'], ['menta', 'Menta', '#d3f3df'],
  ['mantequilla', 'Amarillo', '#fff3bd'], ['lavanda', 'Lavanda', '#e2d8ff'], ['crema', 'Crema', '#fffdf4'], ['tinta', 'Letras', '#5c4268']];

const hoyLocal = () => new Date().toLocaleDateString('en-CA');
const nodo = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };
const boton = (texto, accion, clase = '') => nodo('button', { type: 'button', className: 'btn ' + clase, onclick: accion }, texto);

// Reduce fotos grandes antes de subirlas (GIF y WEBP se suben tal cual para no perder la animación)
async function reducir(archivo) {
  if (!['image/png', 'image/jpeg'].includes(archivo.type) || archivo.size < 300000) return archivo;
  const img = await createImageBitmap(archivo);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const lienzo = nodo('canvas', { width: img.width * k, height: img.height * k });
  lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
  return new Promise(ok => lienzo.toBlob(ok, 'image/webp', 0.85));
}

function formulario(campos, datos, alGuardar, botones) {
  const form = nodo('form'), leer = {};
  for (const [clave, titulo, tipo, extra] of campos) {
    const valor = datos[clave];
    const opciones = typeof extra === 'function' ? extra() : extra;
    if (tipo === 'imagen' || tipo === 'audio') {
      let url = valor || '';
      const vista = nodo('span');
      const pintar = () => vista.replaceChildren(...(!url ? [] : [tipo === 'imagen' ? nodo('img', { src: url, className: 'vista', alt: '' }) : 'Archivo cargado ✓ ', boton('Quitar', () => { url = ''; entrada.value = ''; pintar(); })]));
      const entrada = nodo('input', { type: 'file', accept: tipo === 'imagen' ? 'image/png,image/jpeg,image/webp,image/gif' : 'audio/*,.mp3,.m4a,.ogg,.wav' });
      pintar();
      form.append(nodo('label', {}, titulo, entrada), vista);
      leer[clave] = async () => entrada.files[0] ? (url = await API.subir(await reducir(entrada.files[0]))) : url;
    } else {
      const c = tipo === 'largo' || tipo === 'lineas' ? nodo('textarea', { rows: 4 })
        : tipo === 'opciones' ? nodo('select', {}, ...(valor && !opciones.some(([v]) => v === valor) ? [[valor, valor], ...opciones] : opciones).map(([v, t]) => nodo('option', { value: v }, t)))
        : nodo('input', { type: { fecha: 'date', color: 'color' }[tipo] || 'text' });
      if (tipo === 'sugerencias') {
        c.setAttribute('list', 'lista-' + clave);
        form.append(nodo('datalist', { id: 'lista-' + clave }, ...opciones.map(o => nodo('option', { value: o }))));
      }
      c.name = clave;
      if (valor !== undefined) c.value = Array.isArray(valor) ? valor.join('\n') : valor;
      else if (tipo === 'fecha') c.value = hoyLocal();
      form.append(nodo('label', {}, titulo, c));
      leer[clave] = () => tipo === 'lineas' ? c.value.split('\n').map(x => x.trim()).filter(Boolean) : c.value.trim();
    }
  }
  const estado = nodo('output'), fila = nodo('div', { className: 'fila' });
  for (const [texto, extra] of botones) fila.append(boton(texto, async () => {
    fila.querySelectorAll('button').forEach(b => b.disabled = true);
    estado.textContent = 'Guardando…';
    try {
      const nuevos = {};
      for (const k in leer) nuevos[k] = await leer[k]();
      await alGuardar(nuevos, extra);
      estado.textContent = 'Guardado ✓';
    } catch (e) { estado.textContent = e.message; avisar('No se guardó', limpiar(String(e.message))); }
    fila.querySelectorAll('button').forEach(b => b.disabled = false);
  }));
  form.onsubmit = e => e.preventDefault();
  form.append(fila, estado);
  return form;
}

// Guarda sin pisar lo que la otra administradora haya cambiado mientras tanto
async function guardar(fila, cambios) {
  if (!fila.actualizado) return (await API.crear('contenido', { ...fila, ...cambios }))[0];
  const r = await API.cambiar('contenido', `id=eq.${encodeURIComponent(fila.id)}&actualizado=eq.${encodeURIComponent(fila.actualizado)}`, cambios);
  if (!r.length) throw new Error('No se guardó: este contenido cambió mientras lo editabas. Copia tu texto y vuelve a abrirlo.');
  return r[0];
}

// Borra del almacenamiento los archivos de un contenido eliminado
async function borrarArchivos(datos) {
  const carpeta = `${API.base}/storage/v1/object/public/archivos/`;
  for (const v of Object.values(datos)) {
    if (typeof v !== 'string' || !v.startsWith(carpeta)) continue;
    try { await API.pedir('/storage/v1/object/archivos/' + v.slice(carpeta.length), { metodo: 'DELETE' }); } catch {}
  }
}

// Guarda y borra del almacenamiento las imágenes o canciones que se quitaron o cambiaron
async function guardarYLimpiar(fila, cambios) {
  const nueva = await guardar(fila, cambios);
  const usados = Object.values(cambios.datos || {});
  await borrarArchivos(Object.fromEntries(Object.entries(fila.datos || {}).filter(([, v]) => !usados.includes(v))));
  return nueva;
}

// Cambia una fila fija (secciones, quitados...) partiendo siempre de su versión más reciente
async function ajustar(id, nombre, cambio) {
  const fila = (await API.filas('contenido', `select=*&id=eq.${id}`))[0] || { id, tipo: id, datos: {} };
  const datos = structuredClone(fila.datos);
  cambio(datos);
  await guardar(fila, { datos: { ...datos, nombre }, publicado: true });
  await refrescar();
}

// Refresca la web pública después de un cambio, incluida la vista que se está mirando
async function refrescar() {
  await cargar(); pintarMarco();
  if (!$('#sitio').hidden && !location.hash.startsWith('#admin')) { const y = scrollY; navegar(); scrollTo(0, y); }
  $$('#ventanas .ventana').forEach(v => {
    const id = v.dataset.id;
    if (id !== 'admin' && id !== 'papelera') $('.contenido', v).replaceChildren(aplicarCajas(SECCIONES[id].crear(), id));
  });
  pintarReproductores();
}

// El formulario de un cuadro, abierto sobre la misma página
function ventanaEditar(pestana, quien) {
  $('#ventana-editar')?.remove();
  const d = nodo('dialog', { id: 'ventana-editar' });
  const cerrar = () => { d.close(); d.remove(); };
  d.append(boton('× Cerrar', cerrar), crearPanel(pestana, { solo: true, quien }));
  d.oncancel = () => d.remove();
  document.body.append(d); d.showModal();
}

function crearPanel(inicial, { solo = false, quien } = {}) {
  const panel = nodo('div', { className: 'pagina panel' });
  const marco = (titulo, ...hijos) => {
    const c = el(caja(titulo, ''));
    c.querySelector('.cuerpo').append(...hijos);
    return c;
  };

  if (!API.activa) {
    panel.append(marco('Admin Panel', nodo('p', {}, 'Falta conectar la base de datos.'),
      nodo('p', { className: 'nota' }, 'Sigan la guía CONFIGURAR.md y pongan sus datos en js/config.js.')));
    return panel;
  }

  function entrar() {
    EDITOR.revisar();
    const correo = nodo('input', { type: 'email', required: true, autocomplete: 'username' });
    const clave = nodo('input', { type: 'password', required: true, autocomplete: 'current-password' });
    const estado = nodo('output');
    const form = nodo('form', {}, nodo('label', {}, 'Correo', correo), nodo('label', {}, 'Contraseña', clave), nodo('button', { className: 'btn' }, 'Entrar ♡'), estado);
    form.onsubmit = async e => {
      e.preventDefault(); estado.textContent = 'Entrando…';
      try { await API.entrar(correo.value, clave.value); abrir(); }
      catch (err) { estado.textContent = /invalid/i.test(err.message) ? 'Correo o contraseña incorrectos.' : err.message; }
    };
    panel.replaceChildren(marco('Iniciar sesión', form));
  }

  function abrir(pestana = inicial || 'post') {
    const contenido = nodo('div');
    const menu = [...Object.entries(TIPOS).map(([id, t]) => [id, t.nombre]), ['perfiles', 'Perfiles'], ['secciones', 'Secciones'], ['textos', 'Textos'], ['categorias', 'Categorías'], ['ajustes', 'Personalizar'], ['colores', 'Colores'],
      ['mensajes', 'Mensajes'], ['historial', 'Historial'], ['respaldo', 'Respaldo'], ['revisar', '🔧 Revisar']];
    if (!menu.some(([id]) => id === pestana)) pestana = 'post';
    queueMicrotask(EDITOR.revisar);
    const barra = nodo('div', { className: 'fila' }, ...menu.map(([id, n]) => {
      const b = boton(n, () => abrir(id));
      b.setAttribute('aria-pressed', id === pestana);
      return b;
    }));
    if (solo) panel.replaceChildren(marco('Editar', contenido));
    else panel.replaceChildren(marco('Admin Panel',
      nodo('p', {}, 'Conectada como ', nodo('b', {}, API.sesion.nombre), ' ', boton('Cerrar sesión', async () => { await API.salir(); entrar(); })),
      barra, contenido));
    const vista = TIPOS[pestana] ? () => listado(contenido, pestana) : { perfiles, secciones, textos, categorias, ajustes, colores, mensajes, historial, respaldo, revisar }[pestana].bind(null, contenido);
    contenido.textContent = 'Cargando…';
    vista().catch(e => { contenido.textContent = e.message; if (!API.sesion) entrar(); });
  }

  async function listado(donde, tipo) {
    const t = TIPOS[tipo];
    const filas = await API.filas('contenido', `select=*&tipo=eq.${tipo}&order=creado.desc`);
    const editar = fila => {
      const nueva = fila || { tipo, id: crypto.randomUUID(), datos: {}, publicado: true };
      const botones = t.borrador ? [['Publicar', true], ['Guardar borrador', false]] : [['Guardar', true]];
      donde.replaceChildren(boton('← Volver', () => abrir(tipo)), formulario(t.campos, nueva.datos, async (datos, publicado) => {
        if (tipo === 'post' && !datos.titulo) throw new Error('Falta el título.');
        if (tipo === 'foto' && !datos.img) throw new Error('Falta elegir la foto.');
        await guardarYLimpiar(nueva, { datos, publicado });
        await refrescar(); abrir(tipo);
      }, botones));
    };
    donde.replaceChildren(boton('+ Nuevo', () => editar()), ...filas.map(f => nodo('div', { className: 'item' },
      nodo('span', {}, `${f.datos.titulo || f.datos.nombre || 'Sin título'}${f.publicado ? '' : tipo === 'post' ? ' (borrador)' : ' (quitado)'}`),
      boton('Editar', () => editar(f)),
      boton(f.publicado ? 'Quitar de la página' : tipo === 'post' ? 'Publicar' : 'Poner de nuevo', async () => {
        try { await API.cambiar('contenido', `id=eq.${encodeURIComponent(f.id)}`, { publicado: !f.publicado }); await refrescar(); abrir(tipo); }
        catch (e) { avisar('Ups', 'No se pudo cambiar. Inténtalo otra vez.'); }
      }),
      boton('Eliminar', async () => {
        if (!await confirmar('¿Eliminar? No se puede deshacer.')) return;
        await API.borrar('contenido', `id=eq.${encodeURIComponent(f.id)}`);
        await borrarArchivos(f.datos);
        await refrescar(); abrir(tipo);
      }, 'peligro'))));
    if (!filas.length) donde.append(nodo('p', {}, 'Todavía no hay nada aquí.'));
    if (tipo === 'cancion') await incluidos(donde, tipo, 'canciones', 'Melodías que ya venían');
    if (tipo === 'enlace') await incluidos(donde, tipo, 'enlaces', 'Enlaces que ya venían');
  }

  // Lo que viene de fábrica también se puede quitar y volver a poner
  async function incluidos(donde, tipo, clave, encabezado) {
    const fila = (await API.filas('contenido', 'select=*&id=eq.quitados'))[0];
    donde.append(nodo('h3', {}, encabezado), ...EJEMPLO[clave].map(x => {
      const fuera = fila?.datos[clave]?.includes(x.nombre);
      return interruptor(x.nombre, fuera, () => ajustar('quitados', 'Contenido quitado', d => {
        d[clave] = (d[clave] || []).filter(n => n !== x.nombre);
        if (!fuera) d[clave].push(x.nombre);
      }), () => abrir(tipo));
    }));
  }
  function interruptor(nombre, fuera, accion, despues, ...otros) {
    return nodo('div', { className: 'item' }, nodo('span', {}, nombre + (fuera ? ' (quitado)' : '')), ...otros,
      boton(fuera ? 'Poner de nuevo' : 'Quitar', async () => {
        try { await accion(); despues(); } catch (e) { avisar('Ups', 'No se pudo cambiar. Inténtalo otra vez.'); }
      }, fuera ? '' : 'peligro'));
  }

  async function secciones(donde) {
    const propia = (await API.filas('contenido', 'select=*&id=eq.secciones'))[0]?.datos || {};
    const antes = (await API.filas('contenido', 'select=*&id=eq.ajustes'))[0]?.datos || {};
    const ocultas = propia.ocultas || antes.ocultas || [];
    const fila = (id, base, mapa, lista, actuales, fija) => {
      const fuera = actuales.includes(id);
      const campo = nodo('input', { type: 'text', value: propia[mapa]?.[id] || base });
      campo.setAttribute('aria-label', 'Nombre de ' + base);
      const renombrar = boton('Guardar nombre', async () => {
        try {
          await ajustar('secciones', 'Secciones', d => { d[mapa] = { ...d[mapa], [id]: campo.value.trim() }; });
          renombrar.textContent = 'Guardado ✓';
        } catch (e) { renombrar.textContent = 'Error'; }
      });
      const n = nodo('div', { className: 'item' }, nodo('span', {}, base + (fuera ? ' (quitada)' : '')), campo, renombrar);
      if (!fija) n.append(boton(fuera ? 'Poner de nuevo' : 'Quitar', async () => {
        try {
          await ajustar('secciones', 'Secciones', d => {
            d[lista] = (d[lista] || actuales).filter(x => x !== id);
            if (!fuera) d[lista].push(id);
          });
          abrir('secciones');
        } catch (e) { avisar('Ups', 'No se pudo cambiar. Inténtalo otra vez.'); }
      }, fuera ? '' : 'peligro'));
      return n;
    };
    donde.replaceChildren(
      nodo('p', {}, 'Lo que quiten no se borra: pueden ponerlo de nuevo cuando quieran. Home y Admin siempre se quedan.'),
      nodo('h3', {}, 'Secciones'),
      ...Object.entries(SECCIONES).filter(([, s]) => !s.oculta).map(([id, s]) => fila(id, s.titulo, 'nombres', 'ocultas', ocultas, id === 'home' || id === 'admin')),
      nodo('h3', {}, 'Cajas'),
      ...Object.entries(CAJAS).map(([id, n]) => fila(id, n, 'cajas', 'cajasOcultas', propia.cajasOcultas || [])));
  }

  async function textos(donde) {
    donde.replaceChildren(nodo('p', { className: 'nota' }, 'Para cambiar cualquier otro texto: vayan a la página, pulsen "✎ Editar textos" y toquen lo que quieran cambiar.'));
    await unico(donde, 'textos', 'textos', TEXTOS, 'Textos', EJEMPLO.textos);
    const mapa = (await API.filas('contenido', 'select=*&id=eq.frases'))[0]?.datos.mapa || {};
    if (Object.keys(mapa).length) donde.append(nodo('h3', {}, 'Textos que cambiaron tocándolos'), ...Object.entries(mapa).map(([antes, ahora]) =>
      nodo('div', { className: 'item' }, nodo('span', {}, `${antes} → ${ahora || '(oculto)'}`), boton('Volver al original', async () => {
        try { await ajustar('frases', 'Textos de la página', d => { delete d.mapa[antes]; }); EDITOR.aplicar(); abrir('textos'); }
        catch (e) { avisar('Ups', 'No se pudo cambiar. Inténtalo otra vez.'); }
      }))));
  }
  async function categorias(donde) {
    donde.replaceChildren(nodo('p', { className: 'nota' }, 'Si quitan una categoría de favoritos, lo que tenga dentro se oculta hasta que la pongan otra vez.'));
    await unico(donde, 'categorias', 'categorias', CATEGORIAS, 'Categorías', EJEMPLO.categorias);
  }
  async function colores(donde) {
    const fila = (await API.filas('contenido', 'select=*&id=eq.colores'))[0] || { id: 'colores', tipo: 'colores', datos: {} };
    const inicial = Object.fromEntries(COLORES_SITIO.map(([id, , c]) => [id, fila.datos[id] || c]));
    donde.replaceChildren(formulario(COLORES_SITIO.map(([id, n]) => [id, n, 'color']), inicial, async (datos, originales) => {
      await guardar(fila, { datos: { ...(originales ? {} : datos), nombre: 'Colores' }, publicado: true });
      await refrescar(); abrir('colores');
    }, [['Guardar colores', false], ['Volver a los originales', true]]));
  }

  async function unico(donde, id, tipo, campos, titulo, base = {}) {
    const fila = (await API.filas('contenido', `select=*&id=eq.${id}`))[0] || { id, tipo, datos: {} };
    let actual = fila;
    donde.append(nodo('h3', {}, titulo), formulario(campos, { ...base, ...actual.datos }, async datos => {
      actual = await guardarYLimpiar(actual, { datos: { ...actual.datos, ...datos, nombre: titulo }, publicado: true });
      await refrescar();
      if (solo) { $('#ventana-editar')?.remove(); avisar('¡Guardado!', '<p>Los cambios ya se ven en la página.</p>'); }
    }, [['Guardar', true]]));
  }
  async function perfiles(donde) {
    donde.replaceChildren();
    const de = id => ({ ...EJEMPLO.perfiles[id], apodo: EJEMPLO.perfiles[id].nombre });
    if (quien !== 'tatay') await unico(donde, 'perfil-mizu', 'perfil', PERFIL, 'Mizu', de('mizu'));
    if (quien !== 'mizu') await unico(donde, 'perfil-tatay', 'perfil', PERFIL, 'Tatay', de('tatay'));
  }
  async function ajustes(donde) { donde.replaceChildren(); await unico(donde, 'ajustes', 'ajustes', AJUSTES, 'Personalización', { saludos: EJEMPLO.saludos, amistad: EJEMPLO.amistad }); }

  async function mensajes(donde) {
    const filas = await API.filas('mensajes', 'select=*&order=aprobado.asc,creado.desc');
    donde.replaceChildren(...filas.map(m => nodo('div', { className: 'item' },
      nodo('span', {}, nodo('b', {}, m.quien), ` (${m.tipo}${m.aprobado ? '' : ', pendiente'}): ${m.texto}`),
      boton(m.aprobado ? 'Quitar de la página' : 'Aprobar', async () => { await API.cambiar('mensajes', `id=eq.${m.id}`, { aprobado: !m.aprobado }); await refrescar(); abrir('mensajes'); }),
      boton('Borrar', async () => {
        if (!await confirmar('¿Borrar este mensaje?')) return;
        await API.borrar('mensajes', `id=eq.${m.id}`); await refrescar(); abrir('mensajes');
      }, 'peligro'))));
    if (!filas.length) donde.textContent = 'No hay mensajes.';
  }

  // Prueba cada paso de guardado con datos temporales y muestra dónde falla
  async function revisar(donde) {
    const lista = nodo('div'), id = 'prueba-' + crypto.randomUUID(), filtro = `id=eq.${id}`;
    donde.replaceChildren(nodo('p', {}, 'Revisando… manden una captura de esta lista si algo sale con ✗.'), lista);
    const paso = async (nombre, accion) => {
      try { await accion(); lista.append(nodo('div', { className: 'item' }, `✓ ${nombre}`)); }
      catch (e) { lista.append(nodo('div', { className: 'item' }, `✗ ${nombre}: ${e.message}`)); }
    };
    const exigir = (filas, motivo) => { if (!filas?.length) throw new Error(motivo); };
    await paso('Cuenta administradora', async () => exigir(await API.filas('admins', `select=nombre&user_id=eq.${API.sesion.uid}`), 'esta cuenta no está en la tabla admins'));
    await paso('Guardar texto nuevo', async () => exigir(await API.crear('contenido', { id, tipo: 'prueba', publicado: false, datos: { nombre: 'Prueba' } }), 'la base no devolvió la fila'));
    await paso('Cambiar texto', async () => exigir(await API.cambiar('contenido', filtro, { datos: { nombre: 'Prueba 2' } }), 'no se cambió ninguna fila'));
    await paso('Borrar texto', async () => exigir(await API.borrar('contenido', filtro), 'no se borró ninguna fila'));
    let url;
    await paso('Subir imagen', async () => {
      const lienzo = nodo('canvas', { width: 4, height: 4 });
      url = await API.subir(await new Promise(ok => lienzo.toBlob(ok, 'image/png')));
    });
    if (url) await paso('Ver la imagen subida', () => new Promise((ok, mal) => {
      const img = new Image();
      img.onload = ok; img.onerror = () => mal(new Error('la carpeta "archivos" no es pública'));
      img.src = url;
    }));
    if (url) await borrarArchivos({ url });
    await paso('Leer como visitante', () => API.filas('contenido', 'select=id&limit=1', { publico: true }));
    lista.append(nodo('p', {}, 'Revisión terminada.'));
  }

  async function historial(donde) {
    const filas = await API.filas('historial', 'select=*&order=id.desc&limit=50');
    donde.replaceChildren(...filas.map(h => nodo('div', { className: 'item' },
      nodo('span', {}, `${new Date(h.creado).toLocaleString('es-MX')} · ${h.quien} ${h.accion} ${h.tipo}: ${h.titulo ?? ''}`))));
    if (!filas.length) donde.textContent = 'Todavía no hay cambios.';
  }

  // Pide todas las filas en tandas, para que el respaldo no quede cortado
  async function todas(tabla) {
    const junto = [];
    for (;;) {
      const tanda = await API.filas(tabla, `select=*&order=creado.asc,id.asc&limit=500&offset=${junto.length}`);
      junto.push(...tanda);
      if (tanda.length < 500) return junto;
    }
  }
  async function respaldo(donde) {
    const estado = nodo('output');
    const archivo = nodo('input', { type: 'file', accept: '.json' });
    donde.replaceChildren(
      nodo('p', {}, 'Descarga textos, ajustes y mensajes. Las imágenes y MP3 no van dentro: guarden también sus originales.'),
      boton('Descargar respaldo', async () => {
        try {
          const copia = { version: 1, contenido: await todas('contenido'), mensajes: await todas('mensajes') };
          const url = URL.createObjectURL(new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' }));
          nodo('a', { href: url, download: `cloudroom-respaldo-${hoyLocal()}.json` }).click();
          URL.revokeObjectURL(url);
          estado.textContent = 'Respaldo descargado ✓';
        } catch (e) { estado.textContent = e.message; }
      }),
      nodo('label', {}, 'Restaurar desde un respaldo', archivo),
      boton('Restaurar', async () => {
        try {
          const copia = JSON.parse(await archivo.files[0].text());
          if (copia.version !== 1) throw new Error('Ese archivo no es un respaldo válido.');
          if (!await confirmar('Lo del archivo reemplazará lo que tenga el mismo identificador. ¿Continuar?')) return;
          estado.textContent = 'Restaurando…';
          for (const [tabla, filas] of [['contenido', copia.contenido], ['mensajes', copia.mensajes]]) {
            if (filas.length) await API.pedir(`/rest/v1/${tabla}?on_conflict=id`, { metodo: 'POST', cuerpo: filas, cabeceras: { Prefer: 'resolution=merge-duplicates' } });
          }
          await refrescar(); estado.textContent = 'Restaurado ✓';
        } catch (e) { estado.textContent = e.message; }
      }, 'peligro'), estado);
  }

  API.sesion?.nombre ? abrir() : entrar();
  return panel;
}

function confirmar(pregunta) {
  return new Promise(ok => {
    const d = nodo('dialog', { id: 'confirmar' });
    const cerrar = v => { d.close(); d.remove(); ok(v); };
    d.append(nodo('p', {}, pregunta), boton('Sí', () => cerrar(true), 'peligro'), ' ', boton('No', () => cerrar(false)));
    d.oncancel = () => cerrar(false);
    document.body.append(d); d.showModal();
  });
}
