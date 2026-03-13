// Sayfa yüklenince çalışır
document.addEventListener('DOMContentLoaded', function() {
    
    // Hangi sayfada olduğumuzu bul
    const sayfa = window.location.pathname;

    // Aktif menü linkini vurgula
    const linkler = document.querySelectorAll('nav ul li a');
    linkler.forEach(link => {
        if (link.getAttribute('href') === sayfa) {
            link.style.color = '#2c3e50';
            link.style.fontWeight = '700';
            link.style.borderBottom = '2px solid #3498db';
            link.style.paddingBottom = '3px';
        }
    });
});