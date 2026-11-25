(() => {
  'use strict';

  const status = document.getElementById('download-status');
  const button = document.getElementById('apk-link');
  const qrContainer = document.getElementById('qr-code');
  const qrPlaceholder = document.getElementById('qr-placeholder');

  function makeQr(url) {
    // La librería QR está incluida en esta misma carpeta; no necesita servicios externos.
    const qr = new window.UTSHQRCode(-1, 0);
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    const padding = 4;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${count + padding * 2} ${count + padding * 2}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Código QR para descargar UTSH Informa');
    const bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('width', count + padding * 2);
    bg.setAttribute('height', count + padding * 2);
    bg.setAttribute('fill', '#fff');
    svg.append(bg);
    const path = document.createElementNS(svgNS, 'path');
    let d = '';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (qr.isDark(y,x)) d += `M${x + padding} ${y + padding}h1v1h-1z`;
      }
    }
    path.setAttribute('d', d);
    path.setAttribute('fill', '#0a4231');
    svg.append(path);
    qrContainer.replaceChildren(svg);
    qrContainer.style.display = 'flex';
    qrPlaceholder.style.display = 'none';
  }

  function activate(url) {
    button.href = url;
    button.removeAttribute('aria-disabled');
    button.removeAttribute('tabindex');
    button.classList.remove('is-disabled');
    // En el mismo alojamiento se intenta descargar el APK directamente.
    const target = new URL(url);
    if (target.origin === window.location.origin) {
      button.download = 'UTSH_Informa.apk';
    } else {
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
    }
if (status) {
  status.textContent = 'Escanea el QR o presiona el botón para descargar.';
}
    try {
      makeQr(url);
    } catch (error) {
      console.error('No se pudo generar el QR', error);
if (status) {
  status.textContent =   'Descarga disponible por el botón. No se pudo generar el QR.';

}
    }
  }

  async function init() {
    const specified = String(window.UTSH_CONFIG?.APK_URL || '').trim();
    if (specified) {
      try {
        const url = new URL(specified, document.baseURI);
        if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
          status.textContent = 'Para publicar el APK, usa una dirección HTTPS.';
          return;
        }
        activate(url.href);
      } catch (error) {
        status.textContent = 'Revisa el enlace del APK en config.js.';
      }
      return;
    }

    // Si se sube un APK en descargas/ se detecta solo al cargar la landing.
    // El chequeo es al mismo alojamiento, nunca una petición a otra cuenta privada.
    if (!['http:', 'https:'].includes(window.location.protocol)) return;
    const local = new URL('descargas/utsh_informa.apk', document.baseURI);
    try {
      const reply = await fetch(local.href, { method:'HEAD', cache:'no-store' });
      const mime = (reply.headers.get('content-type') || '').toLowerCase();
      if (reply.ok && !mime.includes('text/html')) activate(local.href);
    } catch (_) {
      // Es normal antes de subir el APK. Se conserva el aviso "Próximamente".
    }
  }

  init();
})();
