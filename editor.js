// "Editar textos": las administradoras tocan cualquier texto de la página y lo cambian
const EDITOR = (() => {
  let activo = false, pasar = false;
  const notas = new WeakMap();
  const FUERA = '.panel, .reloj, #visitas, .calendario, .lapiz, #editor, #confirmar, #modo-editar, script, style, textarea';
  const clave = t => t.trim().replace(/\(\d+\)/g, '(#)');
  const cambio = t => Object.hasOwn(DATOS.frases, clave(t)) ? DATOS.frases[clave(t)].replace('(#)', t.match(/\(\d+\)/)?.[0] || '') : null;

  function poner(n) {
    const padre = n.parentElement;
    if (!padre || padre.closest(FUERA) || padre.closest('.texto, .post h3, .post .meta')) return;
    let nota = notas.get(n);
    if (!nota || nota.puesto !== n.nodeValue) nota = { original: n.nodeValue };
    const t = nota.original.trim();
    if (!t) return;
    const nuevo = cambio(t);
    nota.puesto = nuevo === null ? nota.original : nota.original.replace(t, () => nuevo);
    notas.set(n, nota);
    if (n.nodeValue !== nota.puesto) n.nodeValue = nota.puesto;
  }
  function ponerCampo(c) {
    if (c.closest(FUERA.replace(', textarea', ''))) return;
    c.dataset.original ||= c.placeholder;
    const v = cambio(c.dataset.original) ?? c.dataset.original;
    if (c.placeholder !== v) c.placeholder = v;
  }
  function aplicar(raiz = document.body) {
    if (raiz.nodeType === 3) return poner(raiz);
    if (raiz.nodeType !== 1) return;
    const paseo = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n = paseo.nextNode(); n; n = paseo.nextNode()) poner(n);
    if (raiz.matches('[placeholder]')) ponerCampo(raiz);
    raiz.querySelectorAll('[placeholder]').forEach(ponerCampo);
  }
  new MutationObserver(lista => lista.forEach(m => m.type === 'characterData' ? poner(m.target) : m.addedNodes.forEach(aplicar)))
    .observe(document.body, { childList: true, characterData: true, subtree: true });

  // Lo que es contenido propio se edita en su parte del panel
  function destino(e) {
    if (e.closest('.post')) return e.closest('[data-tipo], form, summary') ? null : 'post';
    if (e.closest('.rincon-item')) return 'rincon';
    if (e.closest('.foto')) return 'foto';
    if (e.closest('.reproductor output, ol button[data-i]')) return 'cancion';
    if (e.closest('#saludo, [data-caja=novedades] li, [data-caja=todo] label, [data-caja=amistad] .texto')) return 'ajustes';
    if (e.closest('[data-caja=favoritos] li')) return 'favorito';
    if (e.closest('[data-caja=links] li')) return 'enlace';
    if (e.closest('.texto') && e.closest('[data-caja=hello]')) return 'textos';
    if (e.closest('.caja.mizu, .caja.tatay') && !e.closest('b, a, button')) return 'perfiles';
    return null;
  }

  function textoTocado(ev) {
    const punto = document.caretPositionFromPoint?.(ev.clientX, ev.clientY);
    let n = punto?.offsetNode || document.caretRangeFromPoint?.(ev.clientX, ev.clientY)?.startContainer;
    if (n?.nodeType === 3 && n.nodeValue.trim() && ev.target.contains(n)) return n;
    const paseo = document.createTreeWalker(ev.target, NodeFilter.SHOW_TEXT);
    for (n = paseo.nextNode(); n; n = paseo.nextNode()) if (n.nodeValue.trim()) return n;
    return null;
  }

  function ventana(original, actual, usar) {
    const d = nodo('dialog', { id: 'editor' });
    const caja = nodo('textarea', { rows: 4, value: actual });
    const estado = nodo('output');
    const cerrar = () => { d.close(); d.remove(); };
    const guardarTexto = async valor => {
      estado.textContent = 'Guardando…';
      try {
        await ajustar('frases', 'Textos de la página', datos => {
          datos.mapa = { ...datos.mapa };
          if (valor === null) delete datos.mapa[clave(original)]; else datos.mapa[clave(original)] = valor.replace(/\(\d+\)/g, '(#)');
        });
        aplicar(); cerrar();
      } catch (e) { estado.textContent = 'No se pudo guardar: ' + e.message; }
    };
    d.append(nodo('p', {}, 'Cambiar este texto'), caja,
      nodo('div', { className: 'fila' }, boton('Guardar', () => guardarTexto(caja.value.trim())), boton('Original', () => guardarTexto(null)),
        ...(usar ? [boton('Usar el botón', () => { cerrar(); usar(); })] : []), boton('Cancelar', cerrar)),
      estado);
    d.oncancel = cerrar;
    document.body.append(d); d.showModal();
  }

  document.addEventListener('click', ev => {
    if (!activo || pasar || ev.target.closest('.panel, #ventana-editar, #aviso, #pestanas, .lapiz, #editor, #confirmar, #modo-editar')) return;
    const campo = ev.target.closest('[placeholder]');
    const n = campo ? null : textoTocado(ev);
    if (!campo && !n) return;
    ev.preventDefault(); ev.stopPropagation();
    const pulsable = ev.target.closest('a, button, summary');
    const usar = pulsable && (() => { pasar = true; pulsable.click(); pasar = false; });
    if (campo) return ventana(campo.dataset.original || campo.placeholder, campo.placeholder);
    const pestana = destino(n.parentElement);
    if (pestana) { ventanaEditar(pestana, ['mizu', 'tatay'].find(q => n.parentElement.closest('.caja.' + q))); return; }
    ventana(notas.get(n)?.original.trim() || n.nodeValue.trim(), n.nodeValue.trim(), usar);
  }, true);

  const interruptor = nodo('button', { id: 'modo-editar', type: 'button', className: 'btn' });
  function revisar() {
    const admin = Boolean(API.sesion?.nombre);
    if (!admin) activo = false;
    interruptor.hidden = !admin;
    interruptor.textContent = activo ? '✓ Terminar de editar' : '✎ Editar textos';
    interruptor.setAttribute('aria-pressed', activo);
    document.body.classList.toggle('editando', activo);
    document.body.classList.toggle('con-boton', admin);
  }
  interruptor.onclick = () => { activo = !activo; revisar(); };
  document.body.append(interruptor);
  revisar();

  return { aplicar, revisar };
})();
