import { useContext, useEffect, useState } from 'react';
import NoteContext from "../context/notes/noteContext";
import Noteitem from './Noteitem';
import Addnote from './Addnote';

const Notes = ({ authToken }) => {
  const context = useContext(NoteContext);
  const { notes, setNotes, getNotes, editNote } = context;
  const [error, setError] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  const [editError, setEditError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authToken) {
      setNotes([]);
      setError('');
      setEditingNote(null);
      return undefined;
    }

    let isMounted = true;
    setError('');

    getNotes().catch((fetchError) => {
      if (isMounted) {
        setError(fetchError.message);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [authToken, getNotes, setNotes]);

  const openEditModal = (note) => {
    setEditingNote({ ...note });
    setEditError('');
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditingNote((currentNote) => ({ ...currentNote, [name]: value }));
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setEditError('');
    setIsSaving(true);

    try {
      await editNote(
        editingNote._id,
        editingNote.title,
        editingNote.description,
        editingNote.tag
      );
      setEditingNote(null);
    } catch (saveError) {
      setEditError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {authToken ? <Addnote /> : <p className="text-danger mt-3" role="status">Log in to manage your notes.</p>}
      <div className="row my-3">
        <h1>Your Notes</h1>
        <div className="row my-3">
          {notes.length === 0 && <p className="text-muted" role="status">No notes to display.</p>}
        </div>
        
        {error && <p className="text-danger" role="alert">{error}</p>}
        {notes.map((note) => {
          return <Noteitem key={note._id} updateNote={openEditModal} note={note} />
        })}
      </div>
      {editingNote && (
        <>
          <div
            className="modal fade show d-block"
            role="dialog"
            aria-modal="true"
            aria-labelledby="editNoteTitle"
          >
            <div className="modal-dialog">
              <div className="modal-content">
                <form onSubmit={handleEditSubmit}>
                  <div className="modal-header">
                    <h2 className="modal-title fs-5" id="editNoteTitle">Edit note</h2>
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Close"
                      onClick={() => setEditingNote(null)}
                    />
                  </div>
                  <div className="modal-body">
                    {editError && <p className="text-danger" role="alert">{editError}</p>}
                    <div className="mb-3">
                      <label htmlFor="edit-title" className="form-label">Title</label>
                      <input
                        id="edit-title"
                        name="title"
                        className="form-control"
                        value={editingNote.title}
                        onChange={handleEditChange}
                        minLength="3"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="edit-description" className="form-label">Description</label>
                      <textarea
                        id="edit-description"
                        name="description"
                        className="form-control"
                        value={editingNote.description}
                        onChange={handleEditChange}
                        minLength="5"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="edit-tag" className="form-label">Tag</label>
                      <input
                        id="edit-tag"
                        name="tag"
                        className="form-control"
                        value={editingNote.tag}
                        onChange={handleEditChange}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEditingNote(null)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" />
        </>
      )}
    </>
  )

}

export default Notes
