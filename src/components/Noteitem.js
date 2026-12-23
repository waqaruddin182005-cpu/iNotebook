
import React, { useContext, useState } from 'react'
import noteContext from '../context/notes/noteContext';


const Noteitem = (props) => {
  const context = useContext(noteContext);
  const { deleteNote } = context;
  const { note,updateNote } = props;
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setError('');
    try {
      await deleteNote(note._id);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <div className="col-md-3">
      <div className="card my-3">
        <div className="card-body">
          <div className="d-flex align-items-center">
            <h5 className="card-title">{note.title}</h5>

            <button type="button" className="note-action mx-2" aria-label="Delete note" onClick={handleDelete}>
              <i className="fa-solid fa-trash" aria-hidden="true"></i>
            </button>
            <button type="button" className="note-action mx-2" aria-label="Edit note" onClick={() => updateNote(note)}>
              <i className="fa-solid fa-pen" aria-hidden="true"></i>
            </button>


          </div>
          {error && <p className="text-danger" role="alert">{error}</p>}
          <p className="card-text">{note.description}</p>
        </div>
      </div>
    </div>
  )
}

export default Noteitem
