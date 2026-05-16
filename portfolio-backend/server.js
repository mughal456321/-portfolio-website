const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(express.json());

function readDatabase() {
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
}

function writeDatabase(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function getSafeUser(user) {
    const { password, ...safeCopy } = user;
    return safeCopy;
}

const skills = [
    { id: 1, name: 'HTML5 & CSS3', category: 'frontend', icon: '🎨', level: 'Advanced' },
    { id: 2, name: 'JavaScript', category: 'frontend', icon: '⚡', level: 'Intermediate' },
    { id: 3, name: 'Node.js & Express', category: 'backend', icon: '⚙️', level: 'Intermediate' },
    { id: 4, name: 'React.js', category: 'frontend', icon: '⚛️', level: 'Intermediate' },
    { id: 5, name: 'MongoDB & SQL', category: 'backend', icon: '💾', level: 'Intermediate' },
    { id: 6, name: 'Figma & UI/UX', category: 'design', icon: '📱', level: 'Intermediate' }
];

const projects = [
    { id: 1, title: 'E-Commerce App', description: 'A full-stack shopping platform with secure checkout.', tech: ['React', 'Node.js', 'MongoDB'] },
    { id: 2, title: 'Portfolio Website', description: 'My professional portfolio built with interactive DOM features.', tech: ['HTML', 'CSS', 'JavaScript'] },
    { id: 3, title: 'Task Manager', description: 'API-driven task management tool with real-time updates.', tech: ['Node.js', 'Express', 'SQL'] }
];

function getNextUserId(users) {
    return users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 1;
}

// --- Routes ---
app.get('/', (req, res) => {
    res.json({ message: 'Portfolio Backend API is running!' });
});

app.get('/api/skills', (req, res) => {
    res.json(skills);
});

app.get('/api/projects', (req, res) => {
    res.json(projects);
});

app.get('/api/users', (req, res) => {
    const db = readDatabase();
    res.json(db.users.map(getSafeUser));
});

app.get('/api/users/:id', (req, res) => {
    const db = readDatabase();
    const user = db.users.find(item => item.id === Number(req.params.id));
    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }
    res.json(getSafeUser(user));
});

app.post('/api/users', (req, res) => {
    const { name, email, password, phone, role, message } = req.body;
    const db = readDatabase();

    if (!name || !email || !password || !message) {
        return res.status(400).json({ error: 'Name, email, password, and message are required.' });
    }

    if (db.users.some(item => item.email.toLowerCase() === email.toLowerCase())) {
        return res.status(409).json({ error: 'A user with this email already exists.' });
    }

    const newUser = {
        id: getNextUserId(db.users),
        name,
        email,
        password,
        phone: phone || '',
        role: role || 'Developer',
        message,
        createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDatabase(db);

    res.status(201).json({ message: 'User registered successfully.', user: getSafeUser(newUser) });
});

app.put('/api/users/:id', (req, res) => {
    const { name, email, password, phone, role, message } = req.body;
    const db = readDatabase();
    const userId = Number(req.params.id);
    const user = db.users.find(item => item.id === userId);

    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    if (db.users.some(item => item.email.toLowerCase() === email.toLowerCase() && item.id !== userId)) {
        return res.status(409).json({ error: 'Another user already uses this email.' });
    }

    user.name = name;
    user.email = email;
    if (password) {
        user.password = password;
    }
    user.phone = phone || '';
    user.role = role || 'Developer';
    user.message = message;

    writeDatabase(db);
    res.json({ message: 'User updated successfully.', user: getSafeUser(user) });
});

app.delete('/api/users/:id', (req, res) => {
    const db = readDatabase();
    const userId = Number(req.params.id);
    const existingLength = db.users.length;
    db.users = db.users.filter(item => item.id !== userId);

    if (db.users.length === existingLength) {
        return res.status(404).json({ error: 'User not found.' });
    }

    writeDatabase(db);
    res.json({ message: 'User deleted successfully.' });
});

app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    console.log(`Received message from ${name} (${email}): ${message}`);
    res.status(200).json({
        message: 'Success! Your message has been received.',
        receivedData: { name, email }
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
