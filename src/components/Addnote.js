import React, { useContext, useState } from 'react'
import noteContext from '../context/notes/noteContext';

const Addnote = () => {
  const context = useContext(noteContext);
  const { addNote } = context;
  const [note, setNote] = useState({ title: '', description: '', tag: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setNote({ ...note, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await addNote(note.title, note.description, note.tag);
      setNote({ title: '', description: '', tag: '' });
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <>
      <div className="container my-3">
        <h1>Add a Note</h1>
        <form className="my-3" onSubmit={handleSubmit}>
          {error && <p className="text-danger" role="alert">{error}</p>}
          <div className="mb-3">
            <label htmlFor="title" className="form-label">Title</label>
            <input type="text" className="form-control" id="title" name="title" value={note.title} onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label htmlFor="description" className="form-label">Description</label>
            <input type="text" className="form-control" id="description" name="description" value={note.description} onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label htmlFor="tag" className="form-label">Tag</label>
            <input type="text" className="form-control" id="tag" name="tag" value={note.tag} onChange={handleChange} />
          </div>
          <button disabled={note.title.length < 5 || note.description.length < 5} type="submit" className="btn btn-primary">Add Note</button>
        </form>
      </div>
    </>
  )
}

export default Addnote
