import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL, getImageUrl } from "../config/api";
import "../css/home.css";

type ViewType = "journal" | "images";

interface JournalEntry {
  _id?: string;
  date: string;
  title: string;
  subtitle: string;
  content: string;
  images: string[];
  isRead?: boolean;
}

function Home() {
  const today = new Date();
  const startDate = new Date(2026, 7, 24);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [activeView, setActiveView] = useState<ViewType>("journal");
  const [fetchedEntry, setFetchedEntry] = useState<JournalEntry | null>(null);
  const [savedDates, setSavedDates] = useState<string[]>([]);
  const [loadingEntry, setLoadingEntry] = useState(false);

  const [visibleDate, setVisibleDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const visibleYear = visibleDate.getFullYear();
  const visibleMonth = visibleDate.getMonth();

  const monthName = visibleDate.toLocaleString("default", {
    month: "long",
  });

  const daysInMonth = new Date(
    visibleYear,
    visibleMonth + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    visibleYear,
    visibleMonth,
    1
  ).getDay();

  const getDateOnly = (date: Date) => {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
  };

  const todayOnly = getDateOnly(today);

  // Fetch all entry dates on mount to show heart indicator on calendar
  useEffect(() => {
    const fetchAllDates = async () => {
      try {
        const response = await fetch(`${API_URL}/api/entries`);
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const dates = data.data.map((e: JournalEntry) => e.date);
          setSavedDates(dates);
        }
      } catch (err) {
        console.error("Failed to load saved dates:", err);
      }
    };

    fetchAllDates();
  }, []);

  const formatDateKey = (year: number, monthZeroIndexed: number, day: number) => {
    const mm = String(monthZeroIndexed + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  const isToday = (day: number) => {
    const date = new Date(visibleYear, visibleMonth, day);
    return (
      date.getFullYear() === todayOnly.getFullYear() &&
      date.getMonth() === todayOnly.getMonth() &&
      date.getDate() === todayOnly.getDate()
    );
  };

  const isLockedDate = (day: number) => {
    const date = new Date(visibleYear, visibleMonth, day);
    return date < startDate || date > todayOnly;
  };

  const handlePreviousMonth = () => {
    setVisibleDate(new Date(visibleYear, visibleMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setVisibleDate(new Date(visibleYear, visibleMonth + 1, 1));
  };

  const handleDateClick = async (day: number) => {
    if (isLockedDate(day)) return;

    const date = new Date(visibleYear, visibleMonth, day);
    setSelectedDate(date);
    setActiveView("journal");
    setLoadingEntry(true);

    const dateStr = formatDateKey(visibleYear, visibleMonth, day);

    localStorage.setItem(`read-${visibleYear}-${visibleMonth + 1}-${day}`, "true");

    try {
      // Fetch entry and trigger markRead on backend when viewed
      const res = await fetch(`${API_URL}/api/entries/${dateStr}?markRead=true`);
      const data = await res.json();

      if (data.success && data.data) {
        setFetchedEntry(data.data);
      } else {
        setFetchedEntry(null);
      }
    } catch (error) {
      console.error("Error fetching entry for date:", error);
      setFetchedEntry(null);
    } finally {
      setLoadingEntry(false);
    }
  };

  const handleBack = () => {
    setSelectedDate(null);
    setActiveView("journal");
    setFetchedEntry(null);
  };

  const formattedSelectedDate = selectedDate?.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="home-page">
      {!selectedDate && (
        <section className="calendar-card">
          <div className="calendar-heading">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p className="calendar-kicker">OUR DAYS</p>
              <Link to="/admin" style={{ fontSize: "11px", color: "#4c7354", textDecoration: "none", letterSpacing: "1px" }}>
                Admin ⚙️
              </Link>
            </div>

            <div className="calendar-month-nav">
              <button className="month-button" onClick={handlePreviousMonth}>
                ←
              </button>
              <h1>
                {monthName} {visibleYear}
              </h1>
              <button className="month-button" onClick={handleNextMonth}>
                →
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="calendar-grid">
            {Array.from({ length: firstDayOfMonth }).map((_, index) => (
              <div key={`empty-${index}`} className="calendar-empty" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const locked = isLockedDate(day);
              const todayDate = isToday(day);
              const dateKey = formatDateKey(visibleYear, visibleMonth, day);

              const hasSavedEntry = savedDates.includes(dateKey);
              const read =
                hasSavedEntry ||
                localStorage.getItem(`read-${visibleYear}-${visibleMonth + 1}-${day}`) === "true";

              return (
                <button
                  key={day}
                  className={`
                    calendar-day
                    ${locked ? "locked" : ""}
                    ${todayDate ? "today" : ""}
                    ${read ? "read" : ""}
                  `}
                  disabled={locked}
                  onClick={() => handleDateClick(day)}
                >
                  <span>{day}</span>
                  {read && !locked && <span className="read-indicator">♥</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {selectedDate && (
        <section className="memory-view">
          <div className="memory-top">
            <button className="memory-back" onClick={handleBack}>
              ← Back
            </button>
            <p className="memory-date">{formattedSelectedDate}</p>
          </div>

          {/* DESKTOP TABS */}
          <div className="memory-tabs">
            <button
              className={activeView === "journal" ? "active" : ""}
              onClick={() => setActiveView("journal")}
            >
              Journal
            </button>
            <button
              className={activeView === "images" ? "active" : ""}
              onClick={() => setActiveView("images")}
            >
              Images
            </button>
          </div>

          {/* TABLET / MOBILE DROPDOWN */}
          <select
            className="memory-select"
            value={activeView}
            onChange={(e) => setActiveView(e.target.value as ViewType)}
          >
            <option value="journal">Journal</option>
            <option value="images">Images</option>
          </select>

          <div className="memory-content">
            {loadingEntry ? (
              <div className="journal-content">
                <p>Loading your memory... ❤️</p>
              </div>
            ) : (
              <>
                {activeView === "journal" && (
                  <div className="journal-content">
                    <p className="journal-small-title">
                      {fetchedEntry?.subtitle || "A LITTLE NOTE FOR YOU"}
                    </p>

                    <h2>{fetchedEntry?.title || "My Dearest Love,"}</h2>

                    {fetchedEntry?.content ? (
                      fetchedEntry.content.split("\n").map((paragraph, i) => (
                        paragraph.trim() ? <p key={i}>{paragraph}</p> : null
                      ))
                    ) : (
                      <>
                        <p>
                          Every single day with you feels like a page straight out of a fairytale. Looking into your eyes, I find a warmth and peace I never knew existed before you came into my life.
                        </p>
                        <p>
                          Thank you for being my anchor, my sweetest comfort, and my absolute favorite person. Every laugh we share and every quiet moment together is a treasure I hold close to my heart.
                        </p>
                        <p>
                          With all my love, always and forever ♥
                        </p>
                      </>
                    )}
                  </div>
                )}

                {activeView === "images" && (
                  <div className="images-content">
                    {fetchedEntry?.images && fetchedEntry.images.length > 0 ? (
                      <div className="memory-gallery-grid">
                        {fetchedEntry.images.map((imgUrl, i) => (
                          <img
                            key={i}
                            src={getImageUrl(imgUrl)}
                            alt={`Memory ${i + 1}`}
                            className="gallery-card-img"
                          />
                        ))}
                      </div>
                    ) : (
                      <p>Our memories will live here ❤️</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default Home;