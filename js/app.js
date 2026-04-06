document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    menuToggle.addEventListener('click', () => {
        // Toggle the 'active' class for the hamburger animation
        menuToggle.classList.toggle('active');
        // Toggle the 'nav-open' class to slide the sidebar in/out
        mainNav.classList.toggle('nav-open');
    });

    // Close menu when a link is clicked (useful for single-page feel)
    document.querySelectorAll('.main-nav a').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            mainNav.classList.remove('nav-open');
        });
    });
});