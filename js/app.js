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

function reveal() {
    const reveals = document.querySelectorAll(".reveal");
    const windowHeight = window.innerHeight;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    // On mobile, trigger when only 5px is visible. On desktop, 30px.
    const triggerPoint = isMobile ? 5 : 30;

    reveals.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        
        if (elementTop < windowHeight - triggerPoint) {
            element.classList.add("active");
        }
    });
}

// Typewriter effect
function typeWriter(elementId, text, speed) {
    let i = 0;
    const element = document.getElementById(elementId);
    if (!element) return;
    element.innerHTML = "";
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

// Core initialization
window.addEventListener("scroll", reveal);

window.onload = () => {
    reveal(); 
    typeWriter("typing-text", "僕はキメ顔でそう言った", 150);
};