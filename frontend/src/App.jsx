import { useState, useEffect } from "react";

const API = "http://127.0.0.1:8001";

function App() {
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState("home");
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Authentication states
  const [showAuth, setShowAuth] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [token, setToken] = useState(
    () => localStorage.getItem("access_token") || "",
  );

  const [userName, setUserName] = useState(
    () => localStorage.getItem("user_name") || "",
  );

  // Fetch events
  useEffect(() => {
    fetch(`${API}/events/`)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to fetch events");
        return response.json();
      })
      .then((data) => setEvents(data))
      .catch(() => {
        setError("Could not load events. Please check the backend server.");
      })
      .finally(() => setLoading(false));
  }, []);

  // Login and Registration
  const handleAuth = async (e) => {
    e.preventDefault();

    setAuthError("");
    setAuthMessage("");
    setAuthLoading(true);

    const endpoint = isRegister ? "/auth/register" : "/auth/login";

    const body = isRegister ? { name, email, password } : { email, password };

    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Authentication failed");
      }

      if (isRegister) {
        setAuthMessage("Registration successful! Please log in.");
        setIsRegister(false);
        setName("");
        setPassword("");
      } else {
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("user_name", data.name);

        setToken(data.access_token);
        setUserName(data.name);
        setShowAuth(false);
        setEmail("");
        setPassword("");
        setAuthMessage("");
        alert("Login successful! Welcome to Eventify.");
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_name");
    setToken("");
    setUserName("");
    alert("Logged out successfully");
  };

  // Book tickets
  const handleBooking = async (event) => {
    const quantity = Number(
      prompt(`How many tickets would you like to book for ${event.title}?`),
    );

    if (!quantity || !Number.isInteger(quantity) || quantity <= 0) {
      alert("Please enter a valid ticket quantity.");
      return;
    }

    if (quantity > event.available_tickets) {
      alert("Not enough tickets available.");
      return;
    }

    try {
      const response = await fetch(`${API}/bookings/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_id: event.id,
          number_of_tickets: quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Booking failed");
      }

      alert("Tickets booked successfully!");

      // Refresh event availability
      const updatedEvents = await fetch(`${API}/events/`);
      const refreshedData = await updatedEvents.json();
      setEvents(refreshedData);
    } catch (err) {
      alert(err.message);
    }
  };

  // Fetch bookings for the logged-in user
  const fetchBookings = async () => {
    if (!token) {
      setShowAuth(true);
      setIsRegister(false);
      setAuthError("Please log in to view your bookings.");
      return;
    }

    setBookingsLoading(true);
    try {
      const response = await fetch(`${API}/bookings/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.detail || "Could not load bookings");
      setBookings(data);
      setPage("bookings");
    } catch (err) {
      alert(err.message);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Cancel a booking
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?"))
      return;

    try {
      const response = await fetch(`${API}/bookings/${bookingId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Cancellation failed");

      alert("Booking cancelled successfully!");
      await fetchBookings();

      const updatedEvents = await fetch(`${API}/events/`);
      if (updatedEvents.ok) setEvents(await updatedEvents.json());
    } catch (err) {
      alert(err.message);
    }
  };

  // Search events
  const filteredEvents = events.filter((event) =>
    `${event.title} ${event.location}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F4F0E6] text-[#26352B]">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-6 border-b border-[#D8D1BE]">
        <h1 className="text-2xl font-bold text-[#526B4F]">Eventify.</h1>

        <div className="flex gap-4 md:gap-6 items-center">
          <button
            onClick={() => setPage("home")}
            className="text-[#526052] hover:text-[#26352B]"
          >
            Home
          </button>

          <button
            onClick={fetchBookings}
            className="text-[#526052] hover:text-[#26352B]"
          >
            My Bookings
          </button>

          {token ? (
            <>
              <span className="text-[#526B4F] hidden md:block">
                Hi, {userName}
              </span>
              <button
                onClick={handleLogout}
                className="bg-[#9B6254] text-white px-5 py-2 rounded-lg hover:bg-[#824E42]"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setShowAuth(true);
                setIsRegister(false);
                setAuthError("");
                setAuthMessage("");
              }}
              className="bg-[#647A55] text-white px-5 py-2 rounded-lg hover:bg-[#526747]"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 md:px-8 py-12">
        {page === "home" ? (
          <>
            <section className="mb-12">
              <p className="text-[#526B4F] font-semibold mb-3 tracking-widest">
                DISCOVER EXPERIENCES
              </p>

              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Find your next{" "}
                <span className="text-[#526B4F]">experience.</span>
              </h2>

              <p className="text-[#77796C] text-lg">
                Discover events, book tickets and make memories.
              </p>
            </section>

            {/* Search */}
            <section className="mb-10">
              <input
                type="text"
                placeholder="Search events by name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:w-1/2 bg-[#FFFCF5] border border-[#D8D1BE] rounded-xl px-5 py-4 outline-none focus:border-[#82936B]"
              />
            </section>

            {/* Event Heading */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Upcoming Events</h3>
              <span className="text-[#77796C] text-sm">
                {filteredEvents.length} events found
              </span>
            </div>

            {loading && (
              <p className="text-[#526B4F] text-lg">Loading events...</p>
            )}

            {error && (
              <p className="text-[#A45F50] bg-[#F1E2DA] p-4 rounded-xl">
                {error}
              </p>
            )}

            {/* Event Cards */}
            {!loading && !error && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredEvents.map((event) => {
                  const eventStarted =
                    new Date(event.event_date).getTime() <= Date.now();

                  const soldOut = event.available_tickets <= 0;
                  const bookingDisabled = eventStarted || soldOut;

                  return (
                    <div
                      key={event.id}
                      className="bg-[#FFFCF5] border border-[#D8D1BE] rounded-2xl p-6 hover:border-[#82936B] transition duration-300"
                    >
                      <div className="h-40 bg-gradient-to-br from-[#82936B] to-[#E7DCC8] rounded-xl flex items-center justify-center text-7xl mb-5">
                        🎟️
                      </div>

                      <span className="text-[#526B4F] text-sm">
                        EVENT #{event.id}
                      </span>

                      <h4 className="text-xl font-bold mt-2 mb-3">
                        {event.title}
                      </h4>

                      <p className="text-[#77796C] text-sm mb-2">
                        📅 {new Date(event.event_date).toLocaleString()}
                      </p>

                      <p className="text-[#77796C] text-sm mb-4">
                        📍 {event.location}
                      </p>

                      <div className="flex justify-between items-center mb-5">
                        <span className="text-2xl font-bold">
                          ₹{event.ticket_price}
                        </span>

                        <span
                          className={`text-sm ${
                            soldOut ? "text-[#A45F50]" : "text-[#5B7B52]"
                          }`}
                        >
                          {soldOut
                            ? "Sold Out"
                            : `${event.available_tickets} tickets left`}
                        </span>
                      </div>

                      <button
                        disabled={bookingDisabled}
                        onClick={() => {
                          if (!token) {
                            setShowAuth(true);
                            setIsRegister(false);
                            setAuthError(
                              "Please log in before booking tickets.",
                            );
                          } else {
                            handleBooking(event);
                          }
                        }}
                        className={`w-full py-3 rounded-xl font-semibold text-white transition ${
                          bookingDisabled
                            ? "bg-slate-700 text-[#77796C] cursor-not-allowed"
                            : "bg-[#647A55] hover:bg-[#526747]"
                        }`}
                      >
                        {soldOut
                          ? "Sold Out"
                          : eventStarted
                            ? "Event Started"
                            : "Book Tickets"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {!loading && !error && filteredEvents.length === 0 && (
              <div className="text-center py-16">
                <p className="text-4xl mb-4">🔍</p>
                <h3 className="text-xl font-semibold">No events found</h3>
                <p className="text-[#77796C] mt-2">
                  Try another event name or location.
                </p>
              </div>
            )}
          </>
        ) : (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <p className="text-[#647A55] font-semibold tracking-widest mb-2">
                  YOUR EVENT JOURNEY
                </p>
                <h2 className="text-4xl font-bold">My Bookings</h2>
                <p className="text-[#77796C] mt-2">
                  View and manage your event tickets.
                </p>
              </div>
              <button
                onClick={() => setPage("home")}
                className="bg-[#647A55] hover:bg-[#526747] text-white px-5 py-3 rounded-xl"
              >
                Browse Events
              </button>
            </div>

            {bookingsLoading ? (
              <p className="text-[#647A55]">Loading your bookings...</p>
            ) : bookings.length === 0 ? (
              <div className="bg-[#FFFCF5] border border-[#D8D1BE] rounded-2xl p-10 text-center">
                <p className="text-4xl mb-3">🎟️</p>
                <h3 className="text-xl font-bold">No bookings yet</h3>
                <p className="text-[#77796C] mt-2">
                  Your booked tickets will appear here.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {bookings.map((booking) => {
                  const bookedEvent = events.find(
                    (event) => event.id === booking.event_id,
                  );
                  const cancelled =
                    booking.status?.toLowerCase() === "cancelled";
                  return (
                    <div
                      key={booking.id}
                      className="bg-[#FFFCF5] border border-[#D8D1BE] rounded-2xl p-6 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <p className="text-sm text-[#647A55] font-semibold">
                            BOOKING #{booking.id}
                          </p>
                          <h3 className="text-xl font-bold mt-1">
                            {bookedEvent?.title || `Event #${booking.event_id}`}
                          </h3>
                        </div>
                        <span
                          className={`text-sm font-semibold px-3 py-1 rounded-full ${cancelled ? "bg-[#F1E2DA] text-[#A45F50]" : "bg-[#E5EBDD] text-[#526B4F]"}`}
                        >
                          {booking.status || "Confirmed"}
                        </span>
                      </div>
                      <div className="space-y-2 text-[#77796C]">
                        <p>
                          🎫 Tickets:{" "}
                          <strong className="text-[#26352B]">
                            {booking.number_of_tickets}
                          </strong>
                        </p>
                        <p>
                          💳 Total:{" "}
                          <strong className="text-[#26352B]">
                            ₹{booking.total_amount}
                          </strong>
                        </p>
                        {bookedEvent?.event_date && (
                          <p>
                            📅{" "}
                            {new Date(bookedEvent.event_date).toLocaleString()}
                          </p>
                        )}
                        {bookedEvent?.location && (
                          <p>📍 {bookedEvent.location}</p>
                        )}
                      </div>
                      {!cancelled && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="mt-5 w-full border border-[#A45F50] text-[#A45F50] hover:bg-[#F1E2DA] py-3 rounded-xl font-semibold"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Login / Registration Modal */}
      {showAuth && (
        <div className="fixed inset-0 bg-[#26352B]/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#FFFCF5] border border-[#D8D1BE] rounded-2xl p-8 w-full max-w-md relative">
            <button
              onClick={() => setShowAuth(false)}
              className="absolute top-4 right-5 text-[#77796C] hover:text-[#26352B] text-2xl"
            >
              ×
            </button>

            <h2 className="text-3xl font-bold text-[#526B4F] mb-2">
              {isRegister ? "Create Account" : "Welcome Back"}
            </h2>

            <p className="text-[#77796C] mb-6">
              {isRegister
                ? "Register to discover and book events."
                : "Log in to continue to Eventify."}
            </p>

            {authMessage && (
              <p className="text-[#5B7B52] mb-4">{authMessage}</p>
            )}

            {authError && <p className="text-[#A45F50] mb-4">{authError}</p>}

            <form onSubmit={handleAuth} className="space-y-4">
              {isRegister && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-[#EEE8D9] border border-[#D8D1BE] rounded-lg px-4 py-3 outline-none focus:border-[#82936B]"
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#EEE8D9] border border-[#D8D1BE] rounded-lg px-4 py-3 outline-none focus:border-[#82936B]"
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#EEE8D9] border border-[#D8D1BE] rounded-lg px-4 py-3 outline-none focus:border-[#82936B]"
              />

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#647A55] text-white hover:bg-[#526747] disabled:opacity-50 py-3 rounded-lg font-semibold"
              >
                {authLoading
                  ? "Please wait..."
                  : isRegister
                    ? "Register"
                    : "Login"}
              </button>
            </form>

            <p className="text-[#77796C] text-center mt-6">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                onClick={() => {
                  setIsRegister(!isRegister);
                  setAuthError("");
                  setAuthMessage("");
                }}
                className="text-[#526B4F] ml-2 hover:text-[#526B4F]"
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </p>
          </div>
        </div>
      )}

      <footer className="border-t border-[#D8D1BE] text-center py-6 text-[#77796C] text-sm">
        © 2026 Eventify. Made for memorable moments.
      </footer>
    </div>
  );
}

export default App;
