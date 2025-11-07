import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [apiStatus, setApiStatus] = useState('checking...');

  // Verifica status da API
  useEffect(() => {
    axios.get('/api/health/')
      .then(response => {
        setApiStatus('✓ Conectado');
      })
      .catch(error => {
        setApiStatus('✗ Erro de conexão');
        console.error('API health check failed:', error);
      });
  }, []);

  // Carrega tasks
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/tasks/');
      setTasks(response.data.results || response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar tasks:', error);
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      await axios.post('/api/tasks/', {
        title: newTask,
        completed: false
      });
      setNewTask('');
      fetchTasks();
    } catch (error) {
      console.error('Erro ao adicionar task:', error);
    }
  };

  const handleToggleTask = async (task) => {
    try {
      await axios.patch(`/api/tasks/${task.id}/`, {
        completed: !task.completed
      });
      fetchTasks();
    } catch (error) {
      console.error('Erro ao atualizar task:', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`/api/tasks/${taskId}/`);
      fetchTasks();
    } catch (error) {
      console.error('Erro ao deletar task:', error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Django + React + Hetzner</h1>
        <p className="status">Status da API: {apiStatus}</p>
      </header>

      <main className="container">
        <div className="task-form">
          <h2>Adicionar Nova Task</h2>
          <form onSubmit={handleAddTask}>
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Digite uma nova task..."
            />
            <button type="submit">Adicionar</button>
          </form>
        </div>

        <div className="task-list">
          <h2>Lista de Tasks</h2>
          {loading ? (
            <p>Carregando...</p>
          ) : tasks.length === 0 ? (
            <p>Nenhuma task encontrada. Adicione uma nova!</p>
          ) : (
            <ul>
              {tasks.map(task => (
                <li key={task.id} className={task.completed ? 'completed' : ''}>
                  <span onClick={() => handleToggleTask(task)}>
                    {task.title}
                  </span>
                  <button onClick={() => handleDeleteTask(task.id)}>Deletar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer>
        <p>Boilerplate profissional Django + React + Docker + Cloudflare R2</p>
      </footer>
    </div>
  );
}

export default App;
