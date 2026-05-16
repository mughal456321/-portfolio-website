document.addEventListener('DOMContentLoaded', () => {
    
    const API_BASE = 'http://localhost:5000/api';

    // --- 1. Theme Toggle (DOM Manipulation) ---
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        themeToggle.innerText = body.classList.contains('light-mode') ? '🌙' : '🌓';
        
        // Visual feedback
        themeToggle.style.transform = 'scale(1.2)';
        setTimeout(() => themeToggle.style.transform = 'scale(1)', 200);
    });

    // --- 2. Dynamic Content Loading (fetch + DOM Manipulation) ---
    async function loadProjects() {
        const container = document.getElementById('projectsContainer');
        try {
            const response = await fetch(`${API_BASE}/projects`);
            const projects = await response.json();
            
            container.innerHTML = ''; // Clear placeholder
            
            projects.forEach(project => {
                const card = document.createElement('div');
                card.className = 'glass-card project-card reveal';
                card.innerHTML = `
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    <div class="project-tech">
                        ${project.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
                    </div>
                `;
                container.appendChild(card);
            });
            
            // Re-observe new elements
            observeElements();
        } catch (err) {
            console.error('Failed to load projects:', err);
            container.innerHTML = '<p>Offline: Connect to backend to see projects.</p>';
        }
    }

    loadProjects();

    // --- 3. Mobile Menu Toggle ---
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenu.classList.toggle('is-active');
        });
    }

    // --- 4. Smooth Scrolling ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            navLinks.classList.remove('active');
            if (mobileMenu) mobileMenu.classList.remove('is-active');
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // --- 5. Dynamic Skills Filter ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filterValue = btn.getAttribute('data-filter');
            skillCards.forEach(card => {
                const category = card.getAttribute('data-category');
                card.style.display = (filterValue === 'all' || filterValue === category) ? 'block' : 'none';
            });
        });
    });

    // --- 6. Backend Integration: Form Submission (POST) ---
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            // Basic validation
            if (formData.name.length < 3 || !formData.email.includes('@') || !formData.message) {
                alert('Please fill the form correctly.');
                return;
            }

            const btn = contactForm.querySelector('button');
            btn.innerText = 'Sending...';

            try {
                const response = await fetch(`${API_BASE}/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok) {
                    btn.innerText = 'Success! ✅';
                    btn.style.background = '#28a745';
                    contactForm.reset();
                } else {
                    throw new Error(result.error);
                }
            } catch (err) {
                btn.innerText = 'Error! ❌';
                console.error('Submission error:', err);
            } finally {
                setTimeout(() => {
                    btn.innerText = 'Send Message';
                    btn.style.background = '';
                }, 3000);
            }
        });
    }

    // --- 7. Intersection Observer ---
    function observeElements() {
        const revealElements = document.querySelectorAll('.reveal');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.1 });
        revealElements.forEach(el => revealObserver.observe(el));
    }
    observeElements();
});
