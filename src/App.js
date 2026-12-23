import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Alert from "./components/Alert";
import Home from "./components/Home";
import About from "./components/About";
import Account from "./components/Account";
import Login from "./components/Login";
import Signup from "./components/Signup";
import './App.css';
import NoteState from "./context/notes/NoteState";

function App() {
  const [authToken, setAuthToken] = useState(() => localStorage.getItem("token"));
  const [alert, setAlert] = useState("");
  const alertTimeout = useRef(null);

  const handleOperationSuccess = useCallback((message) => {
    setAlert(message);
    window.clearTimeout(alertTimeout.current);
    alertTimeout.current = window.setTimeout(() => setAlert(""), 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(alertTimeout.current), []);

  const handleAuthentication = (token) => {
    localStorage.setItem("token", token);
    setAuthToken(token);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setAuthToken(null);
  };

  return (
    <>
      <NoteState onOperationSuccess={handleOperationSuccess}>
        <Router>
          <Navbar authToken={authToken} onLogout={handleLogout} />
        
          <div className="container">
            <Alert message={alert} />
            <Routes>
              <Route path="/" element={<Home authToken={authToken}/>} />
              <Route path="/about" element={<About />} />
              <Route
                path="/account"
                element={
                  <Account
                    authToken={authToken}
                    onLogout={handleLogout}
                    onOperationSuccess={handleOperationSuccess}
                  />
                }
              />
              <Route path="/login" element={<Login onAuthenticated={handleAuthentication} />} />
              <Route path="/signup" element={<Signup onAuthenticated={handleAuthentication} />} />
            </Routes>
          </div>
        </Router>
      </NoteState>
    </>
  );
}

export default App;
