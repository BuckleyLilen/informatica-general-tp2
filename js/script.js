document.addEventListener('DOMContentLoaded', function () {
  const formularioContacto = document.getElementById('formulario-contacto');
  const confirmacionContacto = document.getElementById('contacto-confirmacion');

  if (formularioContacto && confirmacionContacto) {
    const camposContacto = [
      { campo: document.getElementById('nombre'), error: document.getElementById('nombre-error') },
      { campo: document.getElementById('correo'), error: document.getElementById('correo-error') },
      { campo: document.getElementById('motivo'), error: document.getElementById('motivo-error') },
      { campo: document.getElementById('mensaje'), error: document.getElementById('mensaje-error') }
    ];

    // La validación personalizada se activa solo cuando JavaScript está disponible.
    formularioContacto.noValidate = true;

    function validarCampo(campo, error) {
      const valor = campo.value.trim();
      let mensajeError = '';

      if (!valor) {
        mensajeError = 'Este campo es obligatorio.';
      } else if (campo.id === 'correo' && campo.validity.typeMismatch) {
        mensajeError = 'Ingresá un correo electrónico válido.';
      } else if (campo.id === 'mensaje' && valor.length < 10) {
        mensajeError = 'El mensaje debe tener al menos 10 caracteres.';
      } else if (campo.id === 'mensaje' && valor.length > 1000) {
        mensajeError = 'El mensaje no puede superar los 1000 caracteres.';
      }

      error.textContent = mensajeError;
      error.classList.toggle('d-block', Boolean(mensajeError));
      campo.setAttribute('aria-invalid', String(Boolean(mensajeError)));
      return !mensajeError;
    }

    camposContacto.forEach(function (item) {
      if (item.campo.id === 'nombre') {
        item.campo.addEventListener('input', function () {
          const posicion = item.campo.selectionStart;
          const textoHastaCursor = item.campo.value.slice(0, posicion);
          const nombreSinNumeros = item.campo.value.replace(/[0-9]/g, '');

          if (nombreSinNumeros !== item.campo.value) {
            item.campo.value = nombreSinNumeros;
            const nuevaPosicion = textoHastaCursor.replace(/[0-9]/g, '').length;
            item.campo.setSelectionRange(nuevaPosicion, nuevaPosicion);
          }
        });
      }

      item.campo.addEventListener(item.campo.tagName === 'SELECT' ? 'change' : 'input', function () {
        validarCampo(item.campo, item.error);
      });
    });

    formularioContacto.addEventListener('submit', function (evento) {
      evento.preventDefault();

      const formularioValido = camposContacto.reduce(function (valido, item) {
        return validarCampo(item.campo, item.error) && valido;
      }, true);

      if (!formularioValido) {
        const primerCampoInvalido = camposContacto.find(function (item) {
          return item.campo.getAttribute('aria-invalid') === 'true';
        });
        primerCampoInvalido.campo.focus();
        confirmacionContacto.hidden = true;
        return;
      }

      const nombre = document.getElementById('nombre').value.trim();
      confirmacionContacto.textContent = '¡Gracias, ' + nombre + '! El formulario se completó correctamente.';
      confirmacionContacto.hidden = false;
      formularioContacto.reset();
      camposContacto.forEach(function (item) {
        item.campo.removeAttribute('aria-invalid');
        item.error.textContent = '';
        item.error.classList.remove('d-block');
      });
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
