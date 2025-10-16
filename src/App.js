import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });
  const [newTask, setNewTask] = useState('');
  const [filter, setFilter] = useState('all');
  const [showTodoList, setShowTodoList] = useState(false);

  // Notes state
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem('notes');
    return savedNotes ? JSON.parse(savedNotes) : [];
  });
  const [showNotes, setShowNotes] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState('Personal');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteTitle, setEditingNoteTitle] = useState('');
  const [editingNoteContent, setEditingNoteContent] = useState('');
  const [editingNoteCategory, setEditingNoteCategory] = useState('Personal');
  const [searchTerm, setSearchTerm] = useState('');
  const [noteFilter, setNoteFilter] = useState('all');

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save notes to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([...tasks, { id: Date.now(), text: newTask, completed: false }]);
      setNewTask('');
    }
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  const totalPending = tasks.filter(task => !task.completed).length;
  const totalCompleted = tasks.filter(task => task.completed).length;
  const progressPercentage = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  // Notes functions
  const addNote = () => {
    if (newNoteTitle.trim() && newNoteContent.trim()) {
      setNotes([...notes, {
        id: Date.now(),
        title: newNoteTitle,
        content: newNoteContent,
        category: newNoteCategory,
        pinned: false,
        archived: false,
        createdAt: new Date()
      }]);
      setNewNoteTitle('');
      setNewNoteContent('');
      setNewNoteCategory('Personal');
    }
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  const togglePin = (id) => {
    setNotes(notes.map(note =>
      note.id === id ? { ...note, pinned: !note.pinned } : note
    ));
  };

  const toggleArchive = (id) => {
    setNotes(notes.map(note =>
      note.id === id ? { ...note, archived: !note.archived } : note
    ));
  };

  const startEditingNote = (id, title, content, category) => {
    setEditingNoteId(id);
    setEditingNoteTitle(title);
    setEditingNoteContent(content);
    setEditingNoteCategory(category);
  };

  const saveEditNote = () => {
    setNotes(notes.map(note =>
      note.id === editingNoteId ? {
        ...note,
        title: editingNoteTitle,
        content: editingNoteContent,
        category: editingNoteCategory
      } : note
    ));
    setEditingNoteId(null);
    setEditingNoteTitle('');
    setEditingNoteContent('');
    setEditingNoteCategory('Personal');
  };

  const cancelEditNote = () => {
    setEditingNoteId(null);
    setEditingNoteTitle('');
    setEditingNoteContent('');
    setEditingNoteCategory('Personal');
  };

  const filteredNotes = notes
    .filter(note => {
      if (noteFilter === 'pinned') return note.pinned && !note.archived;
      if (noteFilter === 'archived') return note.archived;
      if (noteFilter === 'Work') return note.category === 'Work' && !note.archived;
      if (noteFilter === 'Study') return note.category === 'Study' && !note.archived;
      if (noteFilter === 'Personal') return note.category === 'Personal' && !note.archived;
      return !note.archived;
    })
    .filter(note =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.createdAt - a.createdAt;
    });

  return (
    <div className="app">
      {!showTodoList && !showNotes && (
        <header className="header">
          <button onClick={() => { setShowTodoList(true); setShowNotes(false); }} className="header-btn">
            ToDoList
          </button>
          <button onClick={() => { setShowNotes(true); setShowTodoList(false); }} className="header-btn">
            Notes
          </button>
        </header>
      )}
      {showTodoList && (
        <div className="container">
          <h1 className="title">Task Manager</h1>
          <p className="tagline">Organize your tasks with style</p>
          <div className="input-container">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="What needs to be done?"
              className="task-input"
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
            />
            <button onClick={addTask} className="add-btn">+</button>
          </div>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
          </div>
          <div className="task-list">
            {filteredTasks.map(task => (
              <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleComplete(task.id)}
                  className="task-checkbox"
                />
                <span className="task-text">{task.text}</span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="delete-btn"
                >
                  &#x1F5D1;
                </button>
              </div>
            ))}
          </div>
          <div className="summary">
            <div className="summary-item">
              <span className="summary-label">Total Pending:</span>
              <span className="summary-value">{totalPending}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Completed:</span>
              <span className="summary-value">{totalCompleted}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Progress:</span>
              <span className="summary-value progress">{progressPercentage}%</span>
            </div>
          </div>
        </div>
      )}
      {showNotes && (
        <div className="notes-container">
          <h1 className="title">Notes</h1>
          <div className="search-container">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search notes..."
              className="search-input"
            />
          </div>
          <div className="note-input-container">
            <input
              type="text"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="Note title..."
              className="note-title-input"
            />
            <textarea
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder="Note content..."
              className="note-content-input"
            />
            <div className="note-bottom-row">
              <select
                value={newNoteCategory}
                onChange={(e) => setNewNoteCategory(e.target.value)}
                className="note-category-select"
              >
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Study">Study</option>
              </select>
              <button onClick={addNote} className="add-note-btn">Add Note</button>
            </div>
          </div>
          <div className="note-filter-buttons">
            <button
              className={`note-filter-btn ${noteFilter === 'all' ? 'active' : ''}`}
              onClick={() => setNoteFilter('all')}
            >
              All
            </button>
            <button
              className={`note-filter-btn ${noteFilter === 'pinned' ? 'active' : ''}`}
              onClick={() => setNoteFilter('pinned')}
            >
              Pinned
            </button>
            <button
              className={`note-filter-btn ${noteFilter === 'Work' ? 'active' : ''}`}
              onClick={() => setNoteFilter('Work')}
            >
              Work
            </button>
            <button
              className={`note-filter-btn ${noteFilter === 'Study' ? 'active' : ''}`}
              onClick={() => setNoteFilter('Study')}
            >
              Study
            </button>
            <button
              className={`note-filter-btn ${noteFilter === 'Personal' ? 'active' : ''}`}
              onClick={() => setNoteFilter('Personal')}
            >
              Personal
            </button>
            <button
              className={`note-filter-btn ${noteFilter === 'archived' ? 'active' : ''}`}
              onClick={() => setNoteFilter('archived')}
            >
              Archived
            </button>
          </div>
          <div className="notes-grid">
            {filteredNotes.map(note => (
              <div key={note.id} className={`note-card ${note.pinned ? 'pinned' : ''} ${note.archived ? 'archived' : ''}`}>
                {editingNoteId === note.id ? (
                  <div className="note-edit-container">
                    <input
                      type="text"
                      value={editingNoteTitle}
                      onChange={(e) => setEditingNoteTitle(e.target.value)}
                      className="edit-note-title"
                    />
                    <textarea
                      value={editingNoteContent}
                      onChange={(e) => setEditingNoteContent(e.target.value)}
                      className="edit-note-content"
                      rows="4"
                    />
                    <select
                      value={editingNoteCategory}
                      onChange={(e) => setEditingNoteCategory(e.target.value)}
                      className="edit-note-category"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Work">Work</option>
                      <option value="Study">Study</option>
                    </select>
                    <div className="edit-actions">
                      <button onClick={saveEditNote} className="save-note-btn">Save</button>
                      <button onClick={cancelEditNote} className="cancel-note-btn">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="note-header">
                      <h3 className="note-title">{note.title}</h3>
                      <span className={`note-category category-${note.category.toLowerCase()}`}>{note.category}</span>
                    </div>
                    <p className="note-content">{note.content}</p>
                    <div className="note-actions">
                      <button
                        onClick={() => togglePin(note.id)}
                        className={`pin-btn ${note.pinned ? 'pinned' : ''}`}
                      >
                        &#x1F4CC;
                      </button>
                      <button
                        onClick={() => startEditingNote(note.id, note.title, note.content, note.category)}
                        className="edit-note-btn"
                      >
                        &#x270F;
                      </button>
                      <button
                        onClick={() => toggleArchive(note.id)}
                        className={`archive-btn ${note.archived ? 'archived' : ''}`}
                      >
                        &#x1F4C1;
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="delete-note-btn"
                      >
                        &#x1F5D1;
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
