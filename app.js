const { useState, useEffect, useMemo } = React;

const CATEGORIES = [
  'All Notes',
  'Work',
  'Personal',
  'Ideas',
  'Others',
];

const STORAGE_KEY = 'notes-app-data-v1';

function formatDate(isoString) {
  try {
    if (!isoString) return '';
    // Use dayjs for consistent, readable date formatting (12-hour clock)
    return dayjs(isoString).format('MMM D, YYYY · hh:mm A');
  } catch {
    return '';
  }
}

function computeDuplicateMap(notes) {
  const map = new Map();
  for (const n of notes) {
    const key = `${n.category}__${n.title.trim().toLowerCase()}`;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return map;
}

function ensureUniqueTitle(notes, noteId, title, category) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return trimmedTitle;

  const sameCategory = notes.filter(
    (n) => n.category === category && n.id !== noteId
  );
  const existingTitles = sameCategory.map((n) => n.title);

  if (!existingTitles.includes(trimmedTitle)) {
    return trimmedTitle;
  }

  // Auto-append numbering: Title (1), Title (2), ...
  let counter = 1;
  let candidate = `${trimmedTitle} (${counter})`;
  const exists = (t) => existingTitles.includes(t);
  while (exists(candidate)) {
    counter += 1;
    candidate = `${trimmedTitle} (${counter})`;
  }
  return candidate;
}

function usePersistedNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setNotes(parsed);
          setLoading(false);
          return;
        }
      } catch {
        // ignore and fall back to JSON file
      }
    }

    // Fallback: load from static JSON
    fetch('./notes.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNotes(data);
        }
      })
      .catch(() => {
        // ignore errors; keep empty state
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!loading) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes, loading]);

  return [notes, setNotes, loading];
}

function NotesApp() {
  const [notes, setNotes, loading] = usePersistedNotes();
  const [selectedCategory, setSelectedCategory] = useState('All Notes');
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const duplicateMap = useMemo(() => computeDuplicateMap(notes), [notes]);

  const filteredNotes = useMemo(() => {
    let list = notes;
    if (selectedCategory !== 'All Notes') {
      list = list.filter((n) => n.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q)
      );
    }
    return list.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes, selectedCategory, search]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const n of notes) {
      counts[n.category] = (counts[n.category] || 0) + 1;
    }
    return counts;
  }, [notes]);

  function handleNewNote() {
    setEditingNote({
      id: null,
      title: '',
      description: '',
      category: selectedCategory === 'All Notes' ? 'Work' : selectedCategory,
    });
    setIsModalOpen(true);
  }

  function handleEdit(note) {
    setEditingNote({ ...note });
    setIsModalOpen(true);
  }

  function handleDelete(noteId) {
    const note = notes.find((n) => n.id === noteId);
    const confirmed = window.confirm(
      `Delete note "${note?.title ?? ''}"? This cannot be undone.`
    );
    if (!confirmed) return;
    setNotes(notes.filter((n) => n.id !== noteId));
  }

  function handleSave(noteDraft) {
    const nowIso = new Date().toISOString();
    const uniqueTitle = ensureUniqueTitle(
      notes,
      noteDraft.id,
      noteDraft.title,
      noteDraft.category
    );

    if (!uniqueTitle) {
      alert('Title cannot be empty.');
      return;
    }

    if (noteDraft.id == null) {
      const newNote = {
        id: Date.now(),
        title: uniqueTitle,
        description: noteDraft.description ?? '',
        category: noteDraft.category,
        createdAt: nowIso,
      };
      setNotes([newNote, ...notes]);
    } else {
      setNotes(
        notes.map((n) =>
          n.id === noteDraft.id
            ? {
                ...n,
                title: uniqueTitle,
                description: noteDraft.description ?? '',
                category: noteDraft.category,
              }
            : n
        )
      );
    }

    setIsModalOpen(false);
    setEditingNote(null);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="app-title">Notes</div>
          <button className="new-note-btn" onClick={handleNewNote}>
            + New
          </button>
        </div>
        <div className="category-list">
          {CATEGORIES.map((cat) => (
            <div
              key={cat}
              className={
                'category-item' + (selectedCategory === cat ? ' active' : '')
              }
              onClick={() => setSelectedCategory(cat)}
            >
              <span>{cat}</span>
              <span className="category-count">
                {cat === 'All Notes'
                  ? notes.length
                  : categoryCounts[cat] || 0}
              </span>
            </div>
          ))}
        </div>
      </aside>

      <main className="main">
        <div className="main-header">
          <div className="main-header-title">
            {selectedCategory} · {filteredNotes.length} notes
          </div>
          <input
            className="search-input"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="empty-state-title">Loading notes...</div>
            <div style={{ fontSize: '0.8rem' }}>Fetching your workspace</div>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">No notes here yet</div>
            <div style={{ fontSize: '0.8rem' }}>
              Create your first note with the "New" button.
            </div>
          </div>
        ) : (
          <div className="notes-grid">
            {filteredNotes.map((note) => {
              const dupKey = `${note.category}__${note.title
                .trim()
                .toLowerCase()}`;
              const isDuplicate = (duplicateMap.get(dupKey) || 0) > 1;
              const categoryBadgeClass =
                note.category === 'Work'
                  ? 'badge-category-work'
                  : note.category === 'Personal'
                  ? 'badge-category-personal'
                  : note.category === 'Ideas'
                  ? 'badge-category-ideas'
                  : '';

              return (
                <article
                  key={note.id}
                  className="note-card"
                  onClick={() => handleEdit(note)}
                >
                  <div className="note-title-row">
                    <h3 className="note-title">{note.title}</h3>
                    <div className="note-badges">
                      <span className={`badge ${categoryBadgeClass}`}>
                        {note.category}
                      </span>
                      {isDuplicate && (
                        <span className="badge badge-duplicate">
                          Duplicate title
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="note-body-preview">{note.description}</p>
                  <div className="note-meta-row">
                    <span className="note-timestamp">
                      {formatDate(note.createdAt)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {isModalOpen && (
        <NoteModal
          note={editingNote}
          onClose={() => {
            setIsModalOpen(false);
            setEditingNote(null);
          }}
          onSave={handleSave}
          onDelete={editingNote?.id ? () => handleDelete(editingNote.id) : null}
        />
      )}
    </div>
  );
}

function NoteModal({ note, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(note?.title || '');
  const [description, setDescription] = useState(note?.description || '');
  const [category, setCategory] = useState(note?.category || 'Work');

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      id: note?.id ?? null,
      title,
      description,
      category,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {note?.id ? 'Edit Note' : 'New Note'}
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="modal-label">
            Title
            <input
              className="modal-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
              autoFocus
            />
          </label>
          <label className="modal-label">
            Category
            <select
              className="modal-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.filter((c) => c !== 'All Notes').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label className="modal-label">
            Description
            <textarea
              className="modal-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write your note here..."
            />
          </label>
          <div className="modal-footer">
            <div className="modal-hint">
              Duplicate titles in a category will be auto-numbered and flagged.
            </div>
            <div className="modal-actions">
              {onDelete && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={onDelete}
                >
                  Delete
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<NotesApp />);
