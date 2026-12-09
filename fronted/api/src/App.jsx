import React, { useState, useEffect } from 'react';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(''); // Estado para la categoría
  const [categorySearch, setCategorySearch] = useState(''); // Estado para guardar búsqueda


  // Función para obtener notas autenticadas
  const fetchNotes = async () => {
    const token = localStorage.getItem('token');
    if (!token) return; // Si no hay token, no hacer la solicitud

    try {
      const response = await fetch('http://localhost:3000/notes', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotes(data);
      } else if (response.status === 401) { // Si el token no es válido o ha expirado
        setMessage('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
        handleLogout(); // Llama a la función handleLogout para cerrar sesión
      } else {
        setMessage('No se pudo obtener las notas. Inicia sesión nuevamente.');
        setIsAuthenticated(false);
      }
    } catch (error) {
      setMessage('Error al conectar con el servidor.');
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotes();
    }
  }, [isAuthenticated]);

  // Función para el inicio de sesión
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        setIsAuthenticated(true);
        setMessage('Inicio de sesión exitoso');
        fetchNotes(); // Llama a la función fetchNotes inmediatamente después de iniciar sesión
        setEmail(''); // Limpia el campo de email
        setPassword(''); // Limpia el campo de contraseña
      } else {
        setMessage(`Error en el inicio de sesión: ${data.message}`);
      }
    } catch (error) {
      setMessage('Hubo un error en el servidor.');
    }
  };

  // Función para registrarse
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        setMessage('Usuario registrado exitosamente. Ahora puedes iniciar sesión.');
        setIsRegistering(false);// Cambiar a formulario de inicio de sesión
        setName(''); // Limpia el campo de nombre
        setEmail(''); // Limpia el campo de email
        setPassword(''); // Limpia el campo de contraseña
      } else {
        setMessage(`Error en el registro: ${data.message}`);
      }
    } catch (error) {
      setMessage('Hubo un error en el servidor.');
    }
  };

  // Función para crear una nueva nota
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    const url = editingNoteId ? `http://localhost:3000/notes/${editingNoteId}` : 'http://localhost:3000/notes';
    const method = editingNoteId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content, category }),
      });

      if (response.ok) {
        const updatedNote = await response.json();
        setNotes((prevNotes) =>
          editingNoteId
            ? prevNotes.map((note) => (note.id === editingNoteId ? updatedNote : note))
            : [...prevNotes, updatedNote]
        );
        setTitle('');
        setContent('');
        setCategory('');
        setEditingNoteId(null);
        setMessage('Se creo exitosamente la nota');
      } else {
        setMessage('No se pudo guardar la nota.');
      }
    } catch (error) {
      setMessage('Error al conectar con el servidor.');
    }
  };

  // Eliminar nota
  const handleDelete = async (noteId) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/notes/${noteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        setNotes((prevNotes) => prevNotes.filter((note) => note.id !== noteId));
        setMessage('Se elimino la nota');
      } else {
        setMessage('No se pudo eliminar la nota.');
      }
    } catch (error) {
      setMessage('Error al conectar con el servidor.');
    }
  };

  
  // Preparar la edición de una nota
  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setEditingNoteId(note.id);
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setMessage('Sesión cerrada.');
    setNotes([]); // Limpiar notas al cerrar sesión
  };

  // Función para obtener notas filtradas por categoría
  const handleFilterSearch = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('Debes iniciar sesión para realizar esta acción.');
        return;
      }

      const response = await fetch(`http://localhost:3000/notes/filter?category=${categoryFilter}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotes(data);
        setCategorySearch(categoryFilter); // Actualiza la búsqueda actual
      } else {
        setMessage('Error al obtener las notas filtradas.');
      }
    } catch (error) {
      setMessage('Error al conectar con el servidor.');
    }
  };

  const handleCategorySearch = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
  
    try {
      const response = await fetch(`http://localhost:3000/notes/search?category=${categorySearch}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const filteredNotes = await response.json();
        setNotes(filteredNotes); // Actualiza las notas con las notas filtradas
        setMessage('Se hizo busqueda');
      } else {
        setMessage('No se encontraron notas para esa categoría.');
      }
    } catch (error) {
      setMessage('Error al buscar por categoría.');
    }
  };

  const resetSearch = async () => {
    setCategorySearch(''); // Limpia el filtro
    fetchNotes(); // Vuelve a cargar todas las notas desde el backend
  };
  

  return (
    <div>
      <h1>Gestor de Notas</h1>
      {isAuthenticated ? (
        <>
          <button onClick={handleLogout}>Cerrar Sesión</button>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título"
              required
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Contenido"
              required
            ></textarea>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Categoría"
            />
            <button type="submit">{editingNoteId ? 'Actualizar Nota' : 'Guardar Nota'}</button>
          </form>

          <h2>Notas:</h2>
          <ul>
            {notes.map((note) => (
              <li key={note.id}>
                <strong>{note.title}</strong> - {note.content} ({note.category})
                <button onClick={() => handleEdit(note)}>Editar</button>
                <button onClick={() => handleDelete(note.id)}>Eliminar</button>
              </li>
            ))}
          </ul>

          
          {/* Filtro de categoría */}
          <div>
            <input
              type="text"
              placeholder="Filtrar por categoría"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
            <button onClick={handleFilterSearch}>Búsqueda</button>
            <button onClick={resetSearch}>Restablecer búsqueda</button>
          </div>
          
        </>
      ) : isRegistering ? (
        <form onSubmit={handleRegister}>
          <h2>Registrarse</h2>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre"
            required
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            required
          />
          <button type="submit">Registrarse</button>
          <p>
            ¿Ya tienes una cuenta?{' '}
            <button type="button" onClick={() => setIsRegistering(false)}>
              Iniciar sesión
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={handleLogin}>
          <h2>Iniciar Sesión</h2>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            required
          />
          <button type="submit">Iniciar Sesión</button>
          <p>
            ¿No tienes una cuenta?{' '}
            <button type="button" onClick={() => setIsRegistering(true)}>
              Registrarse
            </button>
          </p>
        </form>
      )}
      {message && <p>{message}</p>}

    </div>
  );
}

export default App;
