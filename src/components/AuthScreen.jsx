import { useState } from "react";
import { Flame, Loader2 } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { supabase } from "../lib/supabaseClient";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Check your email for a verification link.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: COLORS.bg,
        padding: "20px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "360px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "32px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              background: COLORS.surface,
              border: `2px solid ${COLORS.rust}`,
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <Flame size={28} color={COLORS.rust} />
          </div>
          <div style={{ ...styles.display, fontSize: "32px", letterSpacing: "0.06em" }}>IRON LOG</div>
          <div style={{ fontSize: "12px", color: COLORS.chalkDim, marginTop: "4px" }}>Track. Lift. Progress.</div>
        </div>

        <div style={styles.card}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                style={styles.input}
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <input
                style={styles.input}
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={isSignUp ? "new-password" : "current-password"}
              />

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.btnPrimary(COLORS.rust),
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : null}
                {isSignUp ? "Create account" : "Log in"}
              </button>
            </div>
          </form>

          {error && (
            <div style={{ fontSize: "12px", color: COLORS.red, marginTop: "12px", textAlign: "center" }}>{error}</div>
          )}
          {message && (
            <div style={{ fontSize: "12px", color: COLORS.olive, marginTop: "12px", textAlign: "center" }}>{message}</div>
          )}

          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
                setMessage(null);
              }}
              style={{
                background: "none",
                border: "none",
                color: COLORS.chalkDim,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              {isSignUp ? "Already have an account? Log in" : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
