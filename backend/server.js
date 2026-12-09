const express = require('express');
const bcrypt = require('bcryptjs'); // Para encriptar contraseñas
const jwt = require('jsonwebtoken'); // Para manejar JWT
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Conexión a MariaDB
const connection = mysql.createConnection({
    host: '127.0.0.1',
    user: 'luigino',
    password: 'exoforce3d3653d3',
    database: 'gestor_nota'
});

connection.connect((err) => {
    if (err) {
        console.error('Error de conexión: ' + err.stack);
        return;
    }
    console.log('Conectado a la base de datos.');
});

// Clave secreta para firmar los tokens JWT
const JWT_SECRET = 'my_super_secret_key'; // Reemplázalo con process.env.JWT_SECRET en producción

// Ruta para el registro de usuario
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            return res.status(400).json({ message: 'El usuario ya está registrado' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        connection.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });

                res.status(201).json({ message: 'Usuario registrado exitosamente' });
            }
        );
    });
});

// Ruta para el inicio de sesión
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length === 0) {
            return res.status(400).json({ message: 'Usuario no encontrado' });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Contraseña incorrecta' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    });
});

// Ruta protegida para obtener datos solo si el usuario está autenticado
app.get('/protected', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Acceso denegado, no hay token' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(401).json({ message: 'Token no válido' });
        }
        console.log('Usuario autenticado:', user.id); // Aquí se puede verificar el ID del usuario autenticado
    });
});

// Ruta para crear una nota
app.post('/notes', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No autorizado, token requerido' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(401).json({ message: 'Token no válido' });
        }

        const { title, content, category } = req.body;
        connection.query(
            'INSERT INTO notes (title, content, category, user_id) VALUES (?, ?, ?, ?)', 
            [title, content, category, user.id],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ id: result.insertId, title, content, category });
            }
        );
    });
});

// Ruta para obtener todas las notas
app.get('/notes', (req, res) => {
    connection.query('SELECT * FROM notes', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json(results);
    });
});

// Ruta para obtener notas filtradas por categoría
app.get('/notes/filter', (req, res) => {
    const { category } = req.query;

    const query = category
        ? 'SELECT * FROM notes WHERE category = ?'
        : 'SELECT * FROM notes';

    connection.query(query, [category], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json(results);
    });
});

app.get('/notes/search', (req, res) => {
    const { category } = req.query;

    connection.query(
        'SELECT * FROM notes WHERE category LIKE ?',
        [`%${category}%`],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        }
    );
});

// Ruta para actualizar una nota
app.put('/notes/:id', (req, res) => {
    const { id } = req.params;
    const { title, content, category } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'No autorizado, token requerido' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(401).json({ message: 'Token no válido' });

        connection.query(
            'UPDATE notes SET title = ?, content = ?, category = ? WHERE id = ? AND user_id = ?',
            [title, content, category, id, user.id],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });

                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: 'Nota no encontrada o no autorizada' });
                }
                res.json({ id, title, content, category });
            }
        );
    });
});

// Ruta para eliminar una nota
app.delete('/notes/:id', (req, res) => {
    const { id } = req.params;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'No autorizado, token requerido' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(401).json({ message: 'Token no válido' });

        connection.query(
            'DELETE FROM notes WHERE id = ? AND user_id = ?',
            [id, user.id],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });

                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: 'Nota no encontrada o no autorizada' });
                }
                res.json({ message: 'Nota eliminada exitosamente' });
            }
        );
    });
});



app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});
