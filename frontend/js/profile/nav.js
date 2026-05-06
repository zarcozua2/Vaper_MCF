export function initNav() {
    const navLinks = document.querySelectorAll('.account-nav .nav-link[data-target]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const targetId = link.getAttribute('data-target');
            document.querySelectorAll('.profile-section').forEach(sec => {
                sec.style.display = 'none';
                sec.classList.remove('active');
            });
            const activeSection = document.getElementById(targetId);
            if (activeSection) {
                activeSection.style.display = 'block';
                activeSection.classList.add('active');
            }
            const sectionTitle = document.getElementById('section-title');
            if (sectionTitle) sectionTitle.textContent = link.getAttribute('data-title') || link.textContent.trim().substring(2);
        });
    });

    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    if (tabParam) {
        const targetLink = document.querySelector(`.account-nav .nav-link[data-target="section-${tabParam}"]`);
        if (targetLink) {
            setTimeout(() => targetLink.click(), 50);
        }
    }
}
