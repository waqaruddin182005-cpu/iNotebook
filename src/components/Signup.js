import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Signup = ({ onAuthenticated }) => {
  const [details, setDetails] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setDetails({ ...details, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/createuser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.errors?.map((item) => item.msg).join(", ") || "Unable to create your account.");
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
    <div className="container my-4">
      <h1>Create an account</h1>
      <form className="my-3" onSubmit={handleSubmit}>
        {error && <p className="text-danger" role="alert">{error}</p>}
        <div className="mb-3">
          <label htmlFor="name" className="form-label">Name</label>
          <input
            type="text"
            className="form-control"
            id="name"
            name="name"
            autoComplete="name"
            minLength="6"
            value={details.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            id="email"
            name="email"
            autoComplete="email"
            value={details.email}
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
            autoComplete="new-password"
            minLength="5"
            value={details.password}
            onChange={handleChange}
            required
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link>.</p>
    </div>
  );
};

export default Signup;
