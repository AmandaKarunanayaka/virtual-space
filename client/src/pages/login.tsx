import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config/api";
import "../css/login.css";

function Login() {
  const [anniversary, setAnniversary] = useState("");
  const [firstMet, setFirstMet] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMessage("");

    try {
      const response = await fetch(`${API_URL}/api/access/login`, {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            anniversary,
            firstMet,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        console.log("Login successful ❤️");

        localStorage.setItem("token", data.token);

        navigate("/home");
      } else {
        setErrorMessage(data.message);
      }
    } catch (error) {
      console.error("Login failed:", error);

      setErrorMessage("Dates are wrong mage chuti manika 🥺");
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <p className="login-kicker">OUR LITTLE SPACE</p>

        <h1>Before you come in...</h1>

        <p className="login-subtitle">
          Just two tiny questions for mage hurathale.
        </p>

        {errorMessage && (
          <div className="login-error">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="question-group">
            <label htmlFor="anniversary">
              Day of our anniversary
            </label>

            <input
              id="anniversary"
              type="date"
              value={anniversary}
              onChange={(e) => setAnniversary(e.target.value)}
              required
            />
          </div>

          <div className="question-group">
            <label htmlFor="firstMet">
              Day we first met
            </label>

            <input
              id="firstMet"
              type="date"
              value={firstMet}
              onChange={(e) => setFirstMet(e.target.value)}
              required
            />
          </div>

          <button type="submit">
            ENTER
          </button>
        </form>
      </section>
    </main>
  );
}

export default Login;