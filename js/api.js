// Conexión con Supabase (sin librerías externas)
const API = (() => {
  const activa = Boolean(CONFIG.url && CONFIG.clave);
  const base = CONFIG.url.replace(/\/+$/, '');
  const LLAVE = 'cloudroom-sesion';
  let sesion = null;
  try { sesion = JSON.parse(localStorage.getItem(LLAVE)); } catch {}

  function recordar(s) {
    sesion = s;
    try { s ? localStorage.setItem(LLAVE, JSON.stringify(s)) : localStorage.removeItem(LLAVE); } catch {}
  }

  async function pedir(ruta, { metodo = 'GET', cuerpo, cabeceras = {}, publico = false } = {}) {
    if (!publico && sesion && sesion.vence < Date.now() + 60000) await renovar();
    const h = { apikey: CONFIG.clave, ...cabeceras };
    if (!publico && sesion) h.Authorization = 'Bearer ' + sesion.token;
    const archivo = cuerpo instanceof Blob;
    if (cuerpo && !archivo) h['Content-Type'] = 'application/json';
    const r = await fetch(base + ruta, { method: metodo, headers: h, body: cuerpo && !archivo ? JSON.stringify(cuerpo) : cuerpo });
    const texto = await r.text();
    const json = texto ? JSON.parse(texto) : null;
    if (!r.ok) throw new Error(json?.msg || json?.message || json?.error_description || `Error ${r.status}`);
    return json;
  }

  const guardarSesion = d => recordar({ token: d.access_token, renovar: d.refresh_token, uid: d.user.id, vence: Date.now() + d.expires_in * 1000, nombre: sesion?.nombre });

  async function renovar() {
    try { guardarSesion(await pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', cuerpo: { refresh_token: sesion.renovar }, publico: true })); }
    catch { recordar(null); throw new Error('Tu sesión terminó. Vuelve a entrar.'); }
  }

  async function entrar(email, password) {
    guardarSesion(await pedir('/auth/v1/token?grant_type=password', { metodo: 'POST', cuerpo: { email, password }, publico: true }));
    const yo = await pedir(`/rest/v1/admins?select=nombre&user_id=eq.${sesion.uid}`);
    if (!yo.length) { await salir(); throw new Error('Esta cuenta no es administradora.'); }
    recordar({ ...sesion, nombre: yo[0].nombre });
  }

  async function salir() {
    try { await pedir('/auth/v1/logout?scope=local', { metodo: 'POST' }); } catch {}
    recordar(null);
  }

  const filas = (tabla, consulta, opciones) => pedir(`/rest/v1/${tabla}?${consulta}`, opciones);
  const devolver = { Prefer: 'return=representation' };
  const crear = (tabla, fila) => pedir(`/rest/v1/${tabla}`, { metodo: 'POST', cuerpo: fila, cabeceras: devolver });
  const cambiar = (tabla, filtro, fila) => pedir(`/rest/v1/${tabla}?${filtro}`, { metodo: 'PATCH', cuerpo: fila, cabeceras: devolver });
  const borrar = (tabla, filtro) => pedir(`/rest/v1/${tabla}?${filtro}`, { metodo: 'DELETE', cabeceras: devolver });

  async function subir(archivo) {
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav' }[archivo.type];
    if (!ext) throw new Error('Solo se aceptan imágenes PNG, JPG, WEBP o GIF, y audios MP3, M4A, OGG o WAV.');
    if (archivo.size > 50 * 1024 * 1024) throw new Error('El archivo pesa más de 50 MB.');
    // Algunos equipos nombran distinto el mismo formato
    const tipo = { m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav' }[ext] || archivo.type;
    const nombre = `${crypto.randomUUID()}.${ext}`;
    await pedir(`/storage/v1/object/archivos/${nombre}`, { metodo: 'POST', cuerpo: archivo, cabeceras: { 'Content-Type': tipo } });
    return `${base}/storage/v1/object/public/archivos/${nombre}`;
  }

  return { activa, base, entrar, salir, filas, crear, cambiar, borrar, subir, pedir, get sesion() { return sesion; } };
})();
