import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Login = ({ onAuthenticated }) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setCredentials({ ...credentials, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.errors?.map((item) => item.msg).join(", ") || "Unable to log in.");
      }
      if (!result.authToken) {
        throw new Error("The server did not return an authentication token.");
      }

      onAuthenticated(result.authToken);
      navigate("/");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
    <div className="container my-4">
      <h2 >Login to iNotebook</h2>
      <form className="my-3" onSubmit={handleSubmit}>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            id="email"
            name="email"
            autoComplete="email"
            value={credentials.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            id="password"
            name="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={handleChange}
            required
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p>New to iNotebook? <Link to="/signup">Create an account</Link>.</p>
    </div>
    </>
  );
};

export default Login;
