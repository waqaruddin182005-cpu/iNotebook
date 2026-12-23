import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NoteContext from "../context/notes/noteContext";

const sendAccountRequest = async (path, authToken, method, body) => {
  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      authToken,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json();

  if (!response.ok) {
    const validationError = result.errors?.map((item) => item.msg).join(", ");
    throw new Error(
      result.error || validationError || `Request failed (${response.status}).`
    );
  }

  return result;
};

const formatCsvCell = (value) => {
  let text = String(value ?? "");
  if (/^\s*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
};

const Account = ({ authToken, onLogout, onOperationSuccess }) => {
  const { notes, getNotes, setNotes } = useContext(NoteContext);
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [error, setError] = useState("");
  const [notesError, setNotesError] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(authToken));
  const [isLoadingNotes, setIsLoadingNotes] = useState(Boolean(authToken));
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  useEffect(() => {
    if (!authToken) {
      setAccount(null);
      setError("");
      setNotes([]);
      setIsLoading(false);
      setIsLoadingNotes(false);
      return undefined;
    }

    let isCurrent = true;
    setAccount(null);
    setProfile({ name: "", email: "" });

    const loadAccount = async () => {
      setIsLoading(true);
      setError("");

      try {
        const user = await sendAccountRequest(
          "/api/auth/getuser",
          authToken,
          "POST"
        );

        if (isCurrent) {
          setAccount(user);
          setProfile({ name: user.name, email: user.email });
        }
      } catch (loadError) {
        if (isCurrent) {
          setError(loadError.message);
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    const loadNotes = async () => {
      setIsLoadingNotes(true);
      setNotesError("");
      setNotes([]);

      try {
        await getNotes();
      } catch (loadError) {
        if (isCurrent) {
          setNotesError(loadError.message);
        }
      } finally {
        if (isCurrent) {
          setIsLoadingNotes(false);
        }
      }
    };

    loadAccount();
    loadNotes();

    return () => {
      isCurrent = false;
    };
  }, [authToken, getNotes, setNotes]);

  const handleProfileChange = (event) => {
    setProfile({ ...profile, [event.target.name]: event.target.value });
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError("");
    setIsSavingProfile(true);

    try {
      const updatedAccount = await sendAccountRequest(
        "/api/auth/updateuser",
        authToken,
        "PUT",
        profile
      );
      setAccount(updatedAccount);
      setProfile({ name: updatedAccount.name, email: updatedAccount.email });
      onOperationSuccess("Account details updated.");
    } catch (submitError) {
      setProfileError(submitError.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = (event) => {
    setPasswords({ ...passwords, [event.target.name]: event.target.value });
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setIsChangingPassword(true);

    try {
      await sendAccountRequest(
        "/api/auth/changepassword",
        authToken,
        "PUT",
        passwords
      );
      setPasswords({ currentPassword: "", newPassword: "" });
      onOperationSuccess("Password changed successfully.");
    } catch (submitError) {
      setPasswordError(submitError.message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError("");
    setIsDeletingAccount(true);

    try {
      await sendAccountRequest(
        "/api/auth/deleteuser",
        authToken,
        "DELETE",
        { password: deletePassword }
      );
      setNotes([]);
      onOperationSuccess("Account and notes deleted.");
      onLogout();
      navigate("/login");
    } catch (submitError) {
      setDeleteError(submitError.message);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const downloadNotes = (format) => {
    const exportableNotes = notes.map(({ title, description, tag, date }) => ({
      title,
      description,
      tag,
      date,
    }));
    const isJson = format === "json";
    const content = isJson
      ? JSON.stringify(exportableNotes, null, 2)
      : [
          ["Title", "Description", "Tag", "Date"],
          ...exportableNotes.map((note) => [
            note.title,
            note.description,
            note.tag,
            note.date,
          ]),
        ]
          .map((row) => row.map(formatCsvCell).join(","))
          .join("\r\n");
    const blob = new Blob([content], {
      type: isJson ? "application/json" : "text/csv;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `inotebook-notes-${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  };

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  if (!authToken) {
    return (
      <main className="py-4">
        <h1>My account</h1>
        <p>Please log in to view your account details.</p>
        <Link className="btn btn-primary" to="/login">Log in</Link>
      </main>
    );
  }

  return (
    <main className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">My account</h1>
        <button className="btn btn-outline-secondary" type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>

      {isLoading && <p role="status">Loading account details...</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}

      {account && !isLoading && (
        <>
          <section className="card my-3" aria-labelledby="profile-heading">
            <div className="card-body">
              <h2 id="profile-heading" className="h4">Edit profile</h2>
              <form onSubmit={handleProfileSubmit}>
                {profileError && <p className="text-danger" role="alert">{profileError}</p>}
                <div className="mb-3">
                  <label htmlFor="account-name" className="form-label">Name</label>
                  <input
                    id="account-name"
                    className="form-control"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    minLength="6"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="account-email" className="form-label">Email</label>
                  <input
                    id="account-email"
                    className="form-control"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
                <button className="btn btn-primary" type="submit" disabled={isSavingProfile}>
                  {isSavingProfile ? "Saving..." : "Save profile"}
                </button>
              </form>
            </div>
          </section>

          <section className="card my-3" aria-labelledby="notes-heading">
            <div className="card-body">
              <h2 id="notes-heading" className="h4">Your notes</h2>
              {isLoadingNotes && <p role="status">Loading note count...</p>}
              {notesError && <p className="text-danger" role="alert">{notesError}</p>}
              {!isLoadingNotes && !notesError && (
                <p>You have {notes.length} {notes.length === 1 ? "note" : "notes"}.</p>
              )}
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary"
                  type="button"
                  onClick={() => downloadNotes("json")}
                  disabled={isLoadingNotes || Boolean(notesError)}
                >
                  Export JSON
                </button>
                <button
                  className="btn btn-outline-primary"
                  type="button"
                  onClick={() => downloadNotes("csv")}
                  disabled={isLoadingNotes || Boolean(notesError)}
                >
                  Export CSV
                </button>
              </div>
            </div>
          </section>

          <section className="card my-3" aria-labelledby="password-heading">
            <div className="card-body">
              <h2 id="password-heading" className="h4">Change password</h2>
              <form onSubmit={handlePasswordSubmit}>
                {passwordError && <p className="text-danger" role="alert">{passwordError}</p>}
                <div className="mb-3">
                  <label htmlFor="current-password" className="form-label">Current password</label>
                  <input
                    id="current-password"
                    className="form-control"
                    type="password"
                    name="currentPassword"
                    autoComplete="current-password"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="new-password" className="form-label">New password</label>
                  <input
                    id="new-password"
                    className="form-control"
                    type="password"
                    name="newPassword"
                    autoComplete="new-password"
                    minLength="5"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                <button className="btn btn-primary" type="submit" disabled={isChangingPassword}>
                  {isChangingPassword ? "Changing..." : "Change password"}
                </button>
              </form>
            </div>
          </section>

          <section className="card border-danger my-3" aria-labelledby="delete-heading">
            <div className="card-body">
              <h2 id="delete-heading" className="h4 text-danger">Delete account</h2>
              <p>This permanently deletes your account and all of its notes.</p>
              <form onSubmit={handleDeleteAccount}>
                {deleteError && <p className="text-danger" role="alert">{deleteError}</p>}
                <div className="mb-3">
                  <label htmlFor="delete-password" className="form-label">Confirm your password</label>
                  <input
                    id="delete-password"
                    className="form-control"
                    type="password"
                    autoComplete="current-password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="delete-confirmation" className="form-label">
                    Type DELETE to confirm
                  </label>
                  <input
                    id="delete-confirmation"
                    className="form-control"
                    value={deleteConfirmation}
                    onChange={(event) => setDeleteConfirmation(event.target.value)}
                    required
                  />
                </div>
                <button
                  className="btn btn-danger"
                  type="submit"
                  disabled={isDeletingAccount || deleteConfirmation !== "DELETE"}
                >
                  {isDeletingAccount ? "Deleting..." : "Delete account"}
                </button>
              </form>
            </div>
          </section>
        </>
      )}
    </main>
  );
};

export default Account;
