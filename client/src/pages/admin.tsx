import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, getImageUrl } from "../config/api";
import "../css/admin.css";

interface EntryData {
  _id?: string;
  date: string;
  title: string;
  subtitle: string;
  content: string;
  images: string[];
  isRead?: boolean;
  readAt?: string;
  updatedAt?: string;
}

function Admin() {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split("T")[0];

  const [adminToken, setAdminToken] = useState<string | null>(
    localStorage.getItem("adminToken")
  );
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");

  const [date, setDate] = useState(todayStr);
  const [title, setTitle] = useState("My Dearest Love,");
  const [subtitle, setSubtitle] = useState("A LITTLE NOTE FOR YOU");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");

  const [entriesList, setEntriesList] = useState<EntryData[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const fetchEntries = async () => {
    try {
      const response = await fetch(`${API_URL}/api/entries`);
      const data = await response.json();

      if (data.success) {
        setEntriesList(data.data);
      }
    } catch (error) {
      console.error("Error fetching entries:", error);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchEntries();
    }
  }, [adminToken]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    try {
      const res = await fetch(`${API_URL}/api/entries/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const data = await res.json();

      if (data.success && data.token) {
        localStorage.setItem("adminToken", data.token);
        setAdminToken(data.token);
        setPasscode("");
      } else {
        setAuthError(data.message || "Incorrect admin passcode 🔒");
      }
    } catch (err) {
      console.error("Admin auth error:", err);
      setAuthError("Server connection failed. Make sure backend is running.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setAdminToken(null);
  };

  const handleAddImage = () => {
    if (imageUrl.trim()) {
      setImages([...images, imageUrl.trim()]);
      setImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSelectDate = (selectedDate: string) => {
    setDate(selectedDate);
    setMessage(null);

    const existing = entriesList.find((e) => e.date === selectedDate);
    if (existing) {
      setTitle(existing.title || "My Dearest Love,");
      setSubtitle(existing.subtitle || "A LITTLE NOTE FOR YOU");
      setContent(existing.content || "");
      setImages(existing.images || []);
    } else {
      setTitle("My Dearest Love,");
      setSubtitle("A LITTLE NOTE FOR YOU");
      setContent("");
      setImages([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`${API_URL}/api/entries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          date,
          title,
          subtitle,
          content,
          images,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ text: "Entry saved successfully! ❤️", type: "success" });
        fetchEntries();
      } else {
        if (response.status === 401 || response.status === 403) {
          handleLogout();
          setAuthError("Session expired. Please enter passcode again.");
        } else {
          setMessage({ text: data.message || "Failed to save entry", type: "error" });
        }
      }
    } catch (error) {
      console.error("Save error:", error);
      setMessage({ text: "Server connection failed.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, entryDate: string) => {
    if (!window.confirm(`Are you sure you want to delete entry for ${entryDate}?`)) return;

    try {
      const response = await fetch(`${API_URL}/api/entries/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ text: "Entry deleted successfully", type: "success" });
        fetchEntries();
        if (date === entryDate) {
          setContent("");
          setImages([]);
        }
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const formatReadAt = (readAtStr?: string) => {
    if (!readAtStr) return "";
    const dateObj = new Date(readAtStr);
    return dateObj.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // PASSCODE LOCK SCREEN
  if (!adminToken) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <div className="admin-lock-icon">🔒</div>
          <h2>ADMIN ACCESS ONLY</h2>
          <p>Please enter your secret Master Admin Passcode to continue.</p>

          {authError && <div className="admin-alert error">{authError}</div>}

          <form onSubmit={handleAdminAuth}>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter Admin Passcode (e.g. 7777)"
              autoFocus
              required
            />
            <button type="submit" className="admin-submit-btn">
              UNLOCK ADMIN DASHBOARD
            </button>
          </form>

          <button className="admin-back-link" onClick={() => navigate("/home")}>
            ← Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header-content">
          <h1>OUR LITTLE SPACE — ADMIN PANEL 🔒</h1>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="admin-view-site" onClick={() => navigate("/home")}>
              ← Go to Home View
            </button>
            <button className="admin-logout-btn" onClick={handleLogout}>
              Logout 🔒
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        {/* LEFT COLUMN: JOURNAL ENTRY FORM */}
        <section className="admin-card form-section">
          <h2>Create or Edit Journal Entry</h2>
          <p className="admin-subtitle">Select a date and write your special entry for her.</p>

          {message && (
            <div className={`admin-alert ${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="admin-field-group">
              <label>Select Calendar Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => handleSelectDate(e.target.value)}
                required
              />
            </div>

            <div className="admin-field-group">
              <label>Small Header Kicker</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. A LITTLE NOTE FOR YOU"
              />
            </div>

            <div className="admin-field-group">
              <label>Journal Greeting / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. My Dearest Love,"
                required
              />
            </div>

            <div className="admin-field-group">
              <label>Journal Content (Paragraphs)</label>
              <textarea
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your beautiful journal note here... Separate paragraphs with new lines."
                required
              />
            </div>

            <div className="admin-field-group">
              <label>Memory Images (URLs)</label>
              <div className="admin-image-input-row">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste image URL here..."
                />
                <button type="button" onClick={handleAddImage}>
                  + Add
                </button>
              </div>

              {images.length > 0 && (
                <div className="admin-image-tags">
                  {images.map((img, index) => (
                    <div key={index} className="admin-image-tag">
                      <img src={getImageUrl(img)} alt={`Memory ${index + 1}`} />
                      <button type="button" onClick={() => handleRemoveImage(index)}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="admin-submit-btn" disabled={loading}>
              {loading ? "Saving..." : "Save Journal Entry ❤️"}
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN: READ STATUS SCREEN & ENTRIES LIST */}
        <section className="admin-card status-section">
          <h2>Her Read Receipts & Entries</h2>
          <p className="admin-subtitle">Check when she has viewed your notes.</p>

          <div className="admin-entries-list">
            {entriesList.length === 0 ? (
              <p className="no-entries">No journal entries saved in database yet.</p>
            ) : (
              entriesList.map((entry) => (
                <div key={entry._id} className="admin-entry-item">
                  <div className="admin-entry-header">
                    <div>
                      <span className="entry-date-badge">{entry.date}</span>
                      <h3 className="entry-title-preview">{entry.title}</h3>
                    </div>

                    <div className="admin-entry-actions">
                      <button
                        className="btn-edit"
                        onClick={() => handleSelectDate(entry.date)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => entry._id && handleDelete(entry._id, entry.date)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="entry-content-snippet">
                    {entry.content.substring(0, 100)}...
                  </p>

                  <div className="admin-read-status">
                    {entry.isRead ? (
                      <span className="status-read">
                        ❤️ Read by Her on {formatReadAt(entry.readAt)}
                      </span>
                    ) : (
                      <span className="status-unread">
                        ⏳ Not read by her yet
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Admin;
