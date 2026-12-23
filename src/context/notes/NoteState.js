import { useCallback, useState } from "react";
import NoteContext from "./noteContext";

const host = "http://localhost:5000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("You must be logged in to manage notes.");
  }

  return {
    "Content-Type": "application/json",
    authToken: token,
  };
};

const NoteState = ({ children, onOperationSuccess }) => {
  const [notesState, setNotesState] = useState([]);

  const getNotes = useCallback(async () => {
    const response = await fetch(`${host}/api/notes/fetchallnotes`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Unable to fetch notes (${response.status}).`);
    }

    const notes = await response.json();
    setNotesState(notes);
    onOperationSuccess("Notes loaded successfully.");
  }, [onOperationSuccess]);

  const addNote = async (title, description, tag) => {
    const response = await fetch(`${host}/api/notes/addnote`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, description, tag }),
    });

    if (!response.ok) {
      throw new Error(`Unable to add note (${response.status}).`);
    }

    const newNote = await response.json();
    setNotesState((currentNotes) => [...currentNotes, newNote]);
    onOperationSuccess("Note added successfully.");
  };

  const deleteNote = async (id) => {
    const response = await fetch(`${host}/api/notes/deletenote/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
     
    });

    if (!response.ok) {
      throw new Error(`Unable to delete note (${response.status}).`);
    }

    setNotesState((currentNotes) =>
      currentNotes.filter((note) => note._id !== id)
    );
    onOperationSuccess("Note deleted successfully.");
  };

  const editNote = async (id, title, description, tag) => {
    const response = await fetch(`${host}/api/notes/updatenote/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, description, tag }),
    });

    if (!response.ok) {
      throw new Error(`Unable to update note (${response.status}).`);
    }

    const { note: updatedNote } = await response.json();
    setNotesState((currentNotes) =>
      currentNotes.map((note) => (note._id === id ? updatedNote : note))
    );
    onOperationSuccess("Note updated successfully.");
  };

  return (
    <NoteContext.Provider
      value={{ notes: notesState, setNotes: setNotesState, addNote, deleteNote, editNote, getNotes }}
    >
      {children}
    </NoteContext.Provider>
  );
};

export default NoteState;
