document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = 'http://localhost:5000/api';

    const registerForm = document.getElementById('registerForm');
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const phone = document.getElementById('phone');
    const role = document.getElementById('role');
    const message = document.getElementById('message');
    const terms = document.getElementById('terms');
    const statusBox = document.getElementById('formStatus');
    const userList = document.getElementById('userList').querySelector('tbody');
    const apiSamples = document.getElementById('apiSamples');
    const submitButton = document.getElementById('submitButton');
    const cancelEdit = document.getElementById('cancelEdit');
    const themeToggle = document.getElementById('theme-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;

    let editingUserId = null;

    function setError(input, text) {
        const group = input.closest('.form-group');
        const error = group.querySelector('.error-msg');
        if (error) {
            error.textContent = text;
            error.style.display = 'block';
        }
        input.classList.add('input-error');
    }

    function clearError(input) {
        const group = input.closest('.form-group');
        const error = group.querySelector('.error-msg');
        if (error) {
            error.textContent = '';
            error.style.display = 'none';
        }
        input.classList.remove('input-error');
    }

    function validateEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validatePassword(value) {
        return /^(?=.*[A-Z])(?=.*\d).{8,}$/.test(value);
    }

    function validateForm() {
        let valid = true;

        [fullName, email, password, confirmPassword, message].forEach(clearError);
        clearError(terms);

        if (fullName.value.trim().length < 3) {
            setError(fullName, 'Please enter at least 3 characters.');
            valid = false;
        }

        if (!validateEmail(email.value.trim())) {
            setError(email, 'Please use a valid email address.');
            valid = false;
        }

        if (!editingUserId || password.value.trim().length > 0) {
            if (!validatePassword(password.value)) {
                setError(password, 'Use at least 8 characters, one uppercase letter, and one number.');
                valid = false;
            }

            if (password.value !== confirmPassword.value) {
                setError(confirmPassword, 'Passwords must match.');
                valid = false;
            }
        }

        if (message.value.trim().length === 0) {
            setError(message, 'Tell us about your project or goals.');
            valid = false;
        }

        if (!terms.checked) {
            setError(terms, 'You must agree before submitting.');
            valid = false;
        }

        return valid;
    }

    function showStatus(messageText, type = 'success') {
        statusBox.textContent = messageText;
        statusBox.className = `form-status ${type}`;
        if (type === 'success') {
            statusBox.style.border = '1px solid rgba(40, 167, 69, 0.25)';
        } else {
            statusBox.style.border = '1px solid rgba(255, 77, 77, 0.25)';
        }
    }

    function clearStatus() {
        statusBox.textContent = '';
        statusBox.className = 'form-status';
        statusBox.style.border = 'none';
    }

    function initPageInteractions() {
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                body.classList.toggle('light-mode');
                themeToggle.innerText = body.classList.contains('light-mode') ? '🌙' : '🌓';
            });
        }

        if (mobileMenu) {
            mobileMenu.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                mobileMenu.classList.toggle('is-active');
            });
        }

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                if (!this.getAttribute('href').startsWith('#')) return;
                e.preventDefault();
                navLinks.classList.remove('active');
                if (mobileMenu) mobileMenu.classList.remove('is-active');
                const target = document.querySelector(this.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    function observeElements() {
        const revealElements = document.querySelectorAll('.reveal');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.1 });
        revealElements.forEach(el => revealObserver.observe(el));
    }

    async function loadUsers() {
        try {
            const response = await fetch(`${API_BASE}/users`);
            const users = await response.json();
            userList.innerHTML = '';

            if (!Array.isArray(users) || users.length === 0) {
                userList.innerHTML = '<tr><td colspan="4">No registered users yet.</td></tr>';
                return;
            }

            users.forEach(user => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>
                        <button class="btn btn-secondary btn-edit" data-id="${user.id}">Edit</button>
                        <button class="btn btn-secondary btn-delete" data-id="${user.id}">Delete</button>
                    </td>
                `;
                userList.appendChild(row);
            });
        } catch (err) {
            userList.innerHTML = '<tr><td colspan="4">Failed to load users. Start the backend server.</td></tr>';
            console.error(err);
        }
    }

    async function loadPublicSamples() {
        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/users');
            const samples = await response.json();
            apiSamples.innerHTML = '';

            samples.slice(0, 3).forEach(sample => {
                const card = document.createElement('div');
                card.className = 'sample-card';
                card.innerHTML = `
                    <h4>${sample.name}</h4>
                    <p>${sample.email}</p>
                    <p>${sample.company.name}</p>
                `;
                apiSamples.appendChild(card);
            });
        } catch (err) {
            apiSamples.innerHTML = '<p>External sample data could not be loaded.</p>';
        }
    }

    async function submitUser(event) {
        event.preventDefault();
        clearStatus();

        if (!validateForm()) {
            showStatus('Please correct the highlighted fields.', 'error');
            return;
        }

        const payload = {
            name: fullName.value.trim(),
            email: email.value.trim(),
            password: password.value,
            phone: phone.value.trim(),
            role: role.value,
            message: message.value.trim()
        };

        try {
            submitButton.disabled = true;
            submitButton.textContent = editingUserId ? 'Updating...' : 'Registering...';

            const url = editingUserId ? `${API_BASE}/users/${editingUserId}` : `${API_BASE}/users`;
            const method = editingUserId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || 'Unable to submit registration');
            }

            showStatus(editingUserId ? 'User updated successfully.' : 'Registration completed successfully.');
            registerForm.reset();
            editingUserId = null;
            submitButton.textContent = 'Register Account';
            await loadUsers();
        } catch (err) {
            showStatus(err.message, 'error');
            console.error(err);
        } finally {
            submitButton.disabled = false;
        }
    }

    function populateFormForEdit(user) {
        editingUserId = user.id;
        fullName.value = user.name;
        email.value = user.email;
        phone.value = user.phone || '';
        role.value = user.role || 'Developer';
        message.value = user.message || '';
        password.value = '';
        confirmPassword.value = '';
        terms.checked = true;
        submitButton.textContent = 'Save Changes';
        showStatus('Editing user record. Update the fields and submit.', 'success');
    }

    async function deleteUser(id) {
        if (!confirm('Delete this registered user?')) return;

        try {
            const response = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || 'Unable to delete user');
            }
            showStatus(result.message || 'User deleted successfully.');
            await loadUsers();
        } catch (err) {
            showStatus(err.message, 'error');
            console.error(err);
        }
    }

    function handleTableClick(event) {
        const target = event.target;
        if (target.classList.contains('btn-edit')) {
            const id = target.dataset.id;
            fetch(`${API_BASE}/users/${id}`)
                .then(response => response.json())
                .then(user => populateFormForEdit(user))
                .catch(err => {
                    showStatus('Unable to load user details.', 'error');
                    console.error(err);
                });
        }

        if (target.classList.contains('btn-delete')) {
            deleteUser(target.dataset.id);
        }
    }

    function resetForm() {
        registerForm.reset();
        editingUserId = null;
        submitButton.textContent = 'Register Account';
        clearStatus();
        [fullName, email, password, confirmPassword, message, terms].forEach(clearError);
    }

    registerForm.addEventListener('submit', submitUser);
    cancelEdit.addEventListener('click', resetForm);
    userList.addEventListener('click', handleTableClick);

    initPageInteractions();
    observeElements();
    loadUsers();
    loadPublicSamples();
});
