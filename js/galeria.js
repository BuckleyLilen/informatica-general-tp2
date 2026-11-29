document.addEventListener('DOMContentLoaded', function () {
  if (typeof GLightbox === 'function') {
    GLightbox({
      selector: '.glightbox',
      loop: true,
      touchNavigation: true
    });
  }
});