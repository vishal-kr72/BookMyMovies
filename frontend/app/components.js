// ==================== Shared Components ====================
const { useState, useEffect, useCallback } = React;
const e = React.createElement;

// ---- ICON helper ----
function Icon({ name, size, className, style }) {
  return e('span', {
    className: `material-icons ${className || ''}`,
    style: { fontSize: size || '24px', ...style }
  }, name);
}

// ---- NAVBAR ----
function Navbar({ currentPage, navigate }) {
  const { user, logout, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return e('nav', { className: 'navbar' },
    e('div', {
      className: 'navbar-brand',
      onClick: () => navigate('home')
    },
      e(Icon, { name: 'movie', size: '28px' }),
      'BookMyMovies'
    ),
    e('div', { className: 'nav-links' },
      e('button', {
        className: `nav-link ${currentPage === 'home' ? 'active' : ''}`,
        onClick: () => navigate('home')
      }, 'Home'),
      e('button', {
        className: `nav-link ${currentPage === 'movies' ? 'active' : ''}`,
        onClick: () => navigate('movies')
      }, 'Movies'),
      user ? [
        e('button', {
          key: 'bookings',
          className: `nav-link ${currentPage === 'my-bookings' ? 'active' : ''}`,
          onClick: () => navigate('my-bookings')
        }, 'My Bookings'),
        isAdmin && e('button', {
          key: 'admin',
          className: `nav-link ${currentPage === 'admin' ? 'active' : ''}`,
          onClick: () => navigate('admin'),
          style: { color: '#FFD700' }
        }, e(Icon, { name: 'admin_panel_settings', size: '18px' }), ' Admin'),
        e('div', {
          key: 'user-info',
          style: { display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '8px' }
        },
          e('div', {
            style: {
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--gradient-1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.85rem', fontWeight: 700
            }
          }, user.name?.charAt(0)?.toUpperCase()),
          e('span', { style: { fontSize: '0.85rem', color: 'var(--text-secondary)' } }, user.name?.split(' ')[0])
        ),
        e('button', {
          key: 'logout',
          className: 'nav-link',
          onClick: () => { logout(); navigate('home'); },
          style: { color: 'var(--danger)' }
        }, 'Logout')
      ] : [
        e('button', {
          key: 'login',
          className: 'btn btn-secondary btn-sm',
          onClick: () => navigate('login')
        }, 'Sign In'),
        e('button', {
          key: 'register',
          className: 'btn btn-primary btn-sm',
          onClick: () => navigate('register'),
          style: { marginLeft: '4px' }
        }, 'Sign Up')
      ]
    )
  );
}

// ---- FOOTER ----
function Footer() {
  return e('footer', { className: 'footer' },
    e('div', { className: 'footer-content' },
      e('div', { className: 'footer-grid' },
        e('div', null,
          e('h3', { style: { background: 'var(--gradient-1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } }, '🎬 BookMyMovies'),
          e('p', { style: { marginTop: '0.5rem' } }, 'Your one-stop destination for booking movie tickets online. Experience cinema like never before with premium seat selection and secure payments.')
        ),
        e('div', null,
          e('h3', null, 'Quick Links'),
          e('ul', { className: 'footer-links' },
            e('li', null, e('a', { href: '#' }, 'Movies')),
            e('li', null, e('a', { href: '#' }, 'Theaters')),
            e('li', null, e('a', { href: '#' }, 'Offers'))
          )
        ),
        e('div', null,
          e('h3', null, 'Help'),
          e('ul', { className: 'footer-links' },
            e('li', null, e('a', { href: '#' }, 'FAQs')),
            e('li', null, e('a', { href: '#' }, 'Contact Us')),
            e('li', null, e('a', { href: '#' }, 'Terms of Service'))
          )
        ),
        e('div', null,
          e('h3', null, 'Contact'),
          e('p', null, '📧 support@bookmymovies.com'),
          e('p', { style: { marginTop: '4px' } }, '📞 +91 98765 43210')
        )
      ),
      e('div', { className: 'footer-bottom' },
        `© ${new Date().getFullYear()} BookMyMovies. Built with ❤️ using Spring Boot & React.`
      )
    )
  );
}

// ---- LOADING ----
function Loading({ text }) {
  return e('div', { className: 'loading' },
    e('div', { className: 'spinner' }),
    e('span', { style: { color: 'var(--text-muted)', fontSize: '0.9rem' } }, text || 'Loading...')
  );
}

// ---- MOVIE CARD ----
function MovieCard({ movie, onClick }) {
  const [imgError, setImgError] = useState(false);
  const fallback = `https://placehold.co/400x600/151937/6C63FF?text=${encodeURIComponent(movie.title)}`;
  return e('div', { className: 'card movie-card fade-in', onClick },
    e('div', { className: 'poster-container' },
      e('img', {
        className: 'poster',
        src: imgError ? fallback : (movie.posterUrl || fallback),
        alt: movie.title,
        onError: () => setImgError(true),
        loading: 'lazy'
      }),
      e('div', { className: 'poster-overlay' }),
      movie.rating > 0 && e('div', { className: 'movie-rating' },
        e(Icon, { name: 'star', size: '16px' }),
        movie.rating.toFixed(1)
      )
    ),
    e('div', { className: 'movie-info' },
      e('div', { className: 'movie-title' }, movie.title),
      e('div', { className: 'movie-meta' },
        e('span', { className: 'chip chip-primary' }, movie.genre),
        e('span', { className: 'chip chip-secondary' }, movie.language),
        movie.durationMinutes && e('span', {
          style: { fontSize: '0.75rem', color: 'var(--text-muted)' }
        }, `${Math.floor(movie.durationMinutes/60)}h ${movie.durationMinutes%60}m`)
      )
    )
  );
}

window.Icon = Icon;
window.Navbar = Navbar;
window.Footer = Footer;
window.Loading = Loading;
window.MovieCard = MovieCard;
