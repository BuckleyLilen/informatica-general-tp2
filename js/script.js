document.addEventListener('DOMContentLoaded', function () {
  const formularioContacto = document.getElementById('formulario-contacto');
  const confirmacionContacto = document.getElementById('contacto-confirmacion');

  if (formularioContacto && confirmacionContacto) {
    formularioContacto.addEventListener('submit', function (evento) {
      evento.preventDefault();

      const nombre = document.getElementById('nombre').value.trim();
      confirmacionContacto.textContent = '¡Gracias, ' + nombre + '! Recibimos tu mensaje en esta página.';
      confirmacionContacto.hidden = false;
      formularioContacto.reset();
      confirmacionContacto.focus();
    });
  }
  const botonesFavoritos = document.querySelectorAll('[data-album-favorito]');
  const listaFavoritos = document.getElementById('lista-favoritos');
  const mensajeVacio = document.getElementById('favoritos-vacio');
  const claveFavoritos = 'bts-albumes-favoritos';

  if (botonesFavoritos.length === 0 || !listaFavoritos || !mensajeVacio) {
    return;
  }

  let favoritos = [];

  try {
    const favoritosGuardados = JSON.parse(localStorage.getItem(claveFavoritos) || '[]');
    if (Array.isArray(favoritosGuardados)) {
      favoritos = favoritosGuardados;
    }
  } catch (error) {
    favoritos = [];
  }

  function guardarFavoritos() {
    try {
      localStorage.setItem(claveFavoritos, JSON.stringify(favoritos));
    } catch (error) {
      // La selección sigue funcionando mientras la página esté abierta.
    }
  }

  function actualizarLista() {
    botonesFavoritos.forEach(function (boton) {
      const seleccionado = favoritos.includes(boton.dataset.albumFavorito);
      boton.textContent = seleccionado ? 'Quitar de favoritos' : 'Agregar a favoritos';
      boton.setAttribute('aria-pressed', String(seleccionado));
      boton.classList.toggle('favorito-seleccionado', seleccionado);
    });

    listaFavoritos.replaceChildren();
    mensajeVacio.hidden = favoritos.length > 0;

    favoritos.forEach(function (idAlbum) {
      const album = document.getElementById('album-' + idAlbum);
      if (!album) {
        return;
      }

      const elemento = document.createElement('li');
      elemento.className = 'favorito-item';

      const enlace = document.createElement('a');
      enlace.href = '#album-' + idAlbum;
      enlace.textContent = album.querySelector('h4').textContent;

      const botonQuitar = document.createElement('button');
      botonQuitar.type = 'button';
      botonQuitar.className = 'btn boton-favorito-lista';
      botonQuitar.textContent = 'Quitar';
      botonQuitar.setAttribute('aria-label', 'Quitar ' + enlace.textContent + ' de favoritos');
      botonQuitar.addEventListener('click', function () {
        cambiarFavorito(idAlbum);
      });

      elemento.append(enlace, botonQuitar);
      listaFavoritos.append(elemento);
    });
  }

  function cambiarFavorito(idAlbum) {
    if (favoritos.includes(idAlbum)) {
      favoritos = favoritos.filter(function (favorito) {
        return favorito !== idAlbum;
      });
    } else {
      favoritos.push(idAlbum);
    }

    guardarFavoritos();
    actualizarLista();
  }

  botonesFavoritos.forEach(function (boton) {
    boton.addEventListener('click', function () {
      cambiarFavorito(boton.dataset.albumFavorito);
    });
  });

  actualizarLista();
});
