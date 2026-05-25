// ==================== Main App with Router ====================
const eM = React.createElement;
const { useState, useCallback } = React;

function App() {
  const [page, setPage] = useState('home');
  const [params, setParams] = useState({});

  const navigate = useCallback((pg, prms = {}) => {
    setPage(pg);
    setParams(prms);
    window.scrollTo(0, 0);
  }, []);

  let content;
  switch (page) {
    case 'home': content = eM(HomePage, { navigate }); break;
    case 'movies': content = eM(MoviesPage, { navigate }); break;
    case 'movie-detail': content = eM(MovieDetailPage, { navigate, params }); break;
    case 'seats': content = eM(SeatSelectionPage, { navigate, params }); break;
    case 'payment': content = eM(PaymentPage, { navigate, params }); break;
    case 'confirmation': content = eM(ConfirmationPage, { navigate, params }); break;
    case 'my-bookings': content = eM(MyBookingsPage, { navigate }); break;
    case 'login': content = eM(LoginPage, { navigate }); break;
    case 'register': content = eM(RegisterPage, { navigate }); break;
    case 'admin': content = eM(AdminDashboard, { navigate }); break;
    default: content = eM(HomePage, { navigate });
  }

  return eM('div', { id: 'app-root' },
    eM(Navbar, { currentPage: page, navigate }),
    eM('main', { style: { flex: 1 } }, content),
    eM(Footer)
  );
}

// ---- MOUNT ----
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(eM(AuthProvider, null, eM(App)));
