const e = React.createElement;
const {useState,useEffect,useCallback} = React;

// HOME PAGE
function HomePage({navigate}){
  const [movies,setMovies]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{movieAPI.getAll().then(r=>{setMovies(r.data||[]);setLoading(false)}).catch(()=>setLoading(false))},[]);
  if(loading) return e(Loading);
  return e('div',null,
    e('div',{className:'hero'},
      e('div',{className:'hero-content'},
        e('h1',null,'Book Your Movie Experience'),
        e('p',null,'Browse the latest blockbusters, pick your seats, and book instantly.'),
        e('button',{className:'btn btn-primary btn-lg',onClick:()=>navigate('movies')},e(Icon,{name:'local_movies',size:'20px'}),'Browse Movies')
      )
    ),
    e('div',{className:'container section'},
      e('h2',{className:'section-title'},'🎬 Now Showing'),
      e('p',{className:'section-subtitle'},'Catch the latest movies in theaters near you'),
      e('div',{className:'grid grid-4'},
        movies.map(m=>e(MovieCard,{key:m.id,movie:m,onClick:()=>navigate('movie-detail',{id:m.id})}))
      ),
      movies.length===0&&e('div',{className:'empty-state'},e(Icon,{name:'movie',size:'64px'}),e('p',null,'No movies available'))
    )
  );
}

// MOVIES LIST
function MoviesPage({navigate}){
  const [movies,setMovies]=useState([]);
  const [filtered,setFiltered]=useState([]);
  const [search,setSearch]=useState('');
  const [genre,setGenre]=useState('All');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{movieAPI.getAll().then(r=>{const d=r.data||[];setMovies(d);setFiltered(d);setLoading(false)}).catch(()=>setLoading(false))},[]);
  useEffect(()=>{
    let f=movies;
    if(search) f=f.filter(m=>m.title.toLowerCase().includes(search.toLowerCase()));
    if(genre!=='All') f=f.filter(m=>m.genre===genre);
    setFiltered(f);
  },[search,genre,movies]);
  const genres=['All',...new Set(movies.map(m=>m.genre))];
  if(loading) return e(Loading);
  return e('div',{className:'container section'},
    e('h2',{className:'section-title'},'All Movies'),
    e('div',{className:'search-bar',style:{marginBottom:'2rem'}},
      e(Icon,{name:'search',size:'20px',style:{color:'var(--text-muted)'}}),
      e('input',{placeholder:'Search movies...',value:search,onChange:ev=>setSearch(ev.target.value)}),
    ),
    e('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'2rem'}},
      genres.map(g=>e('span',{key:g,className:`chip ${genre===g?'chip-primary':'chip-outline'}`,onClick:()=>setGenre(g),style:{cursor:'pointer'}},g))
    ),
    e('div',{className:'grid grid-4'},filtered.map(m=>e(MovieCard,{key:m.id,movie:m,onClick:()=>navigate('movie-detail',{id:m.id})}))),
    filtered.length===0&&e('div',{className:'empty-state'},e('p',null,'No movies found'))
  );
}

// MOVIE DETAIL
function MovieDetailPage({navigate,params}){
  const [movie,setMovie]=useState(null);
  const [shows,setShows]=useState([]);
  const [loading,setLoading]=useState(true);
  const {user}=useAuth();
  useEffect(()=>{
    Promise.all([movieAPI.getById(params.id),showAPI.getByMovie(params.id)])
      .then(([mr,sr])=>{setMovie(mr.data);setShows(sr.data||[]);setLoading(false)})
      .catch(()=>setLoading(false));
  },[params.id]);
  if(loading) return e(Loading);
  if(!movie) return e('div',{className:'container section empty-state'},e('p',null,'Movie not found'));
  const fallback=`https://placehold.co/400x600/151937/6C63FF?text=${encodeURIComponent(movie.title)}`;
  const grouped={};
  shows.forEach(s=>{const k=s.theaterName;if(!grouped[k])grouped[k]=[];grouped[k].push(s)});
  return e('div',{className:'container section fade-in'},
    e('div',{style:{display:'flex',gap:'2rem',flexWrap:'wrap'}},
      e('img',{src:movie.posterUrl||fallback,alt:movie.title,style:{width:280,borderRadius:'var(--radius-lg)',objectFit:'cover'},onError:ev=>{ev.target.src=fallback}}),
      e('div',{style:{flex:1,minWidth:300}},
        e('h1',{style:{fontSize:'2.2rem',fontWeight:800,marginBottom:'0.5rem'}},movie.title),
        e('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'1rem'}},
          e('span',{className:'chip chip-primary'},movie.genre),
          e('span',{className:'chip chip-secondary'},movie.language),
          e('span',{className:'chip chip-outline'},e(Icon,{name:'schedule',size:'14px'}),`${movie.durationMinutes} min`),
          movie.rating>0&&e('span',{className:'chip chip-warning'},e(Icon,{name:'star',size:'14px'}),movie.rating.toFixed(1))
        ),
        e('p',{style:{color:'var(--text-secondary)',lineHeight:1.8,marginBottom:'1.5rem'}},movie.description),
        movie.releaseDate&&e('p',{style:{fontSize:'0.9rem',color:'var(--text-muted)'}},`📅 Release: ${movie.releaseDate}`)
      )
    ),
    e('div',{className:'divider'}),
    e('h2',{className:'section-title',style:{marginBottom:'1.5rem'}},'🎭 Available Shows'),
    shows.length===0?e('div',{className:'empty-state'},e('p',null,'No shows available for this movie')):
    Object.entries(grouped).map(([theater,ss])=>
      e('div',{key:theater,className:'glass-card',style:{marginBottom:'1.5rem'}},
        e('h3',{style:{fontWeight:700,marginBottom:'0.5rem'}},e(Icon,{name:'theater_comedy',size:'20px',style:{verticalAlign:'middle',marginRight:'8px'}}),theater),
        e('p',{style:{fontSize:'0.8rem',color:'var(--text-muted)',marginBottom:'1rem'}},ss[0].theaterCity),
        e('div',{style:{display:'flex',gap:'10px',flexWrap:'wrap'}},
          ss.map(s=>{
            const t=new Date(s.showTime);
            return e('button',{key:s.id,className:'btn btn-secondary btn-sm',
              onClick:()=>{if(!user){navigate('login');return}navigate('seats',{showId:s.id})}
            },t.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
              e('span',{style:{fontSize:'0.7rem',color:'var(--accent)',marginLeft:'4px'}},'₹'+s.basePrice))
          })
        )
      )
    )
  );
}

// SEAT SELECTION
function SeatSelectionPage({navigate,params}){
  const [layout,setLayout]=useState(null);
  const [selected,setSelected]=useState([]);
  const [loading,setLoading]=useState(true);
  const [booking,setBooking]=useState(false);
  const [error,setError]=useState('');
  const {user}=useAuth();
  useEffect(()=>{showAPI.getSeats(params.showId).then(r=>{setLayout(r.data);setLoading(false)}).catch(()=>setLoading(false))},[params.showId]);
  if(loading) return e(Loading);
  if(!layout) return e('div',{className:'container section empty-state'},e('p',null,'Show not found'));
  const rows={};
  (layout.seats||[]).forEach(s=>{const r=s.seatNumber.charAt(0);if(!rows[r])rows[r]=[];rows[r].push(s)});
  Object.values(rows).forEach(r=>r.sort((a,b)=>parseInt(a.seatNumber.slice(1))-parseInt(b.seatNumber.slice(1))));
  const toggle=(seat)=>{
    if(seat.status!=='AVAILABLE')return;
    setSelected(p=>p.find(s=>s.id===seat.id)?p.filter(s=>s.id!==seat.id):[...p,seat]);
  };
  const total=selected.reduce((s,seat)=>s+seat.price,0);
  const doBook=async()=>{
    if(!selected.length)return;setBooking(true);setError('');
    try{
      const res=await bookingAPI.create({showId:parseInt(params.showId),showSeatIds:selected.map(s=>s.id)});
      navigate('payment',{bookingId:res.data.id});
    }catch(err){setError(err.message);setBooking(false)}
  };
  const typeColor={VIP:'var(--accent)',PREMIUM:'var(--secondary)',REGULAR:'var(--border)'};
  return e('div',{className:'container section fade-in'},
    e('h2',{className:'section-title text-center'},'Select Your Seats'),
    e('p',{className:'section-subtitle text-center'},layout.movieTitle,' — ',layout.screenName),
    error&&e('div',{className:'alert alert-error'},e(Icon,{name:'error',size:'20px'}),error),
    e('div',{className:'screen-container'},e('div',{className:'screen'}),e('div',{className:'screen-label'},'SCREEN')),
    e('div',{className:'seat-grid'},
      Object.entries(rows).map(([row,seats])=>
        e('div',{key:row,className:'seat-row'},
          e('span',{className:'seat-row-label'},row),
          seats.map(seat=>{
            const isSel=selected.find(s=>s.id===seat.id);
            const cls=seat.status!=='AVAILABLE'?'booked':isSel?'selected':'available';
            const type=(seat.seatType||'REGULAR').toLowerCase();
            return e('div',{key:seat.id,className:`seat ${cls} ${type}`,onClick:()=>toggle(seat),title:`${seat.seatNumber} - ₹${seat.price} (${seat.seatType})`},
              seat.seatNumber.slice(1)
            );
          }),
          e('span',{className:'seat-row-label'},row)
        )
      )
    ),
    e('div',{className:'seat-legend'},
      e('div',{className:'seat-legend-item'},e('div',{className:'seat-legend-box',style:{background:'var(--bg-surface)',border:'2px solid var(--border)'}}),e('span',null,'Available')),
      e('div',{className:'seat-legend-item'},e('div',{className:'seat-legend-box',style:{background:'var(--primary)'}}),e('span',null,'Selected')),
      e('div',{className:'seat-legend-item'},e('div',{className:'seat-legend-box',style:{background:'var(--bg-hover)',opacity:0.4}}),e('span',null,'Booked')),
      e('div',{className:'seat-legend-item'},e('div',{className:'seat-legend-box',style:{border:'2px solid var(--accent)'}}),e('span',null,'VIP')),
      e('div',{className:'seat-legend-item'},e('div',{className:'seat-legend-box',style:{border:'2px solid var(--secondary)'}}),e('span',null,'Premium'))
    ),
    e('div',{className:`booking-bar ${selected.length?'visible':''}`},
      e('div',{className:'summary'},
        e('span',null,selected.length,' seat(s): ',selected.map(s=>s.seatNumber).join(', ')),
        e('span',{className:'total'},'₹',total.toFixed(0))
      ),
      e('button',{className:'btn btn-primary btn-lg',onClick:doBook,disabled:booking},
        booking?'Booking...':'Proceed to Payment'
      )
    )
  );
}

// PAYMENT PAGE
function PaymentPage({navigate,params}){
  const [booking,setBooking]=useState(null);
  const [loading,setLoading]=useState(true);
  const [paying,setPaying]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{bookingAPI.getById(params.bookingId).then(r=>{setBooking(r.data);setLoading(false)}).catch(()=>setLoading(false))},[params.bookingId]);
  if(loading) return e(Loading);
  if(!booking) return e('div',{className:'container section empty-state'},e('p',null,'Booking not found'));
  const pay=async()=>{
    setPaying(true);setError('');
    try{
      await paymentAPI.create({bookingId:booking.id,razorpayPaymentId:'pay_demo_'+Date.now(),razorpayOrderId:'order_demo_'+Date.now(),razorpaySignature:'sig_demo'});
      navigate('confirmation',{bookingId:booking.id});
    }catch(err){setError(err.message);setPaying(false)}
  };
  return e('div',{className:'container section fade-in',style:{maxWidth:600,margin:'0 auto'}},
    e('h2',{className:'section-title text-center'},'💳 Payment'),
    error&&e('div',{className:'alert alert-error'},error),
    e('div',{className:'glass-card'},
      e('h3',{style:{marginBottom:'1rem'}},'Booking Summary'),
      e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Movie'),e('span',{className:'ticket-value'},booking.movieTitle)),
      e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Theater'),e('span',{className:'ticket-value'},booking.theaterName)),
      e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Seats'),e('span',{className:'ticket-value'},(booking.seatNumbers||[]).join(', '))),
      e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Show Time'),e('span',{className:'ticket-value'},booking.showTime?new Date(booking.showTime).toLocaleString('en-IN'):'')),
      e('div',{className:'divider'}),
      e('div',{style:{display:'flex',justifyContent:'space-between',fontSize:'1.3rem',fontWeight:800}},
        e('span',null,'Total'),e('span',{style:{color:'var(--accent)'}},'₹',booking.totalAmount)
      ),
      e('button',{className:'btn btn-primary btn-lg',style:{width:'100%',marginTop:'1.5rem'},onClick:pay,disabled:paying},
        paying?'Processing...':e(React.Fragment,null,e(Icon,{name:'lock',size:'18px'}),'Pay ₹'+booking.totalAmount)
      ),
      e('p',{style:{textAlign:'center',fontSize:'0.8rem',color:'var(--text-muted)',marginTop:'1rem'}},'🔒 Secured by Razorpay (Demo Mode)')
    )
  );
}

// BOOKING CONFIRMATION
function ConfirmationPage({navigate,params}){
  const [booking,setBooking]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{bookingAPI.getById(params.bookingId).then(r=>{setBooking(r.data);setLoading(false)}).catch(()=>setLoading(false))},[params.bookingId]);
  if(loading) return e(Loading);
  if(!booking) return e('div',{className:'container section empty-state'},e('p',null,'Booking not found'));
  return e('div',{className:'container section fade-in',style:{maxWidth:550,margin:'0 auto',padding:'3rem 1rem'}},
    e('div',{className:'ticket-card'},
      e('div',{className:'ticket-header'},
        e(Icon,{name:'check_circle',size:'48px'}),
        e('h2',null,'Booking Confirmed!'),
        e('p',{style:{opacity:0.8,marginTop:'4px'}},'ID: #BMM-'+booking.id)
      ),
      e('div',{className:'ticket-divider'}),
      e('div',{className:'ticket-body'},
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Movie'),e('span',{className:'ticket-value'},booking.movieTitle)),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Theater'),e('span',{className:'ticket-value'},booking.theaterName)),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Screen'),e('span',{className:'ticket-value'},booking.screenName)),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Seats'),e('span',{className:'ticket-value'},(booking.seatNumbers||[]).join(', '))),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Show Time'),e('span',{className:'ticket-value'},booking.showTime?new Date(booking.showTime).toLocaleString('en-IN'):'')),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Status'),e('span',{className:'chip chip-success'},booking.status)),
        e('div',{className:'ticket-row'},e('span',{className:'ticket-label'},'Amount Paid'),e('span',{className:'ticket-value',style:{color:'var(--accent)',fontSize:'1.2rem'}},'₹',booking.totalAmount))
      )
    ),
    e('div',{style:{textAlign:'center',marginTop:'2rem',display:'flex',gap:'1rem',justifyContent:'center'}},
      e('button',{className:'btn btn-primary',onClick:()=>navigate('my-bookings')},e(Icon,{name:'list',size:'18px'}),'My Bookings'),
      e('button',{className:'btn btn-secondary',onClick:()=>navigate('home')},e(Icon,{name:'home',size:'18px'}),'Home')
    )
  );
}

// MY BOOKINGS
function MyBookingsPage({navigate}){
  const [bookings,setBookings]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{bookingAPI.getMy().then(r=>{setBookings(r.data||[]);setLoading(false)}).catch(()=>setLoading(false))},[]);
  const cancelBooking=async(id)=>{
    if(!confirm('Cancel this booking?'))return;
    try{await bookingAPI.cancel(id);setBookings(b=>b.map(x=>x.id===id?{...x,status:'CANCELLED'}:x))}catch(err){alert(err.message)}
  };
  if(loading) return e(Loading);
  return e('div',{className:'container section fade-in'},
    e('h2',{className:'section-title'},'🎟️ My Bookings'),
    bookings.length===0?e('div',{className:'empty-state'},e(Icon,{name:'confirmation_number',size:'64px'}),e('p',null,'No bookings yet'),e('button',{className:'btn btn-primary mt-2',onClick:()=>navigate('movies')},'Browse Movies')):
    e('div',{className:'grid grid-2'},bookings.map(b=>
      e('div',{key:b.id,className:'card',style:{padding:'1.5rem'}},
        e('div',{className:'flex-between mb-1'},
          e('h3',{style:{fontWeight:700}},b.movieTitle),
          e('span',{className:`chip ${b.status==='CONFIRMED'?'chip-success':b.status==='CANCELLED'?'chip-danger':'chip-warning'}`},b.status)
        ),
        e('p',{style:{fontSize:'0.85rem',color:'var(--text-muted)',marginBottom:'0.5rem'}},b.theaterName,' • ',b.screenName),
        e('p',{style:{fontSize:'0.85rem',color:'var(--text-secondary)'}},e(Icon,{name:'event_seat',size:'16px',style:{verticalAlign:'middle'}}),' ',(b.seatNumbers||[]).join(', ')),
        b.showTime&&e('p',{style:{fontSize:'0.85rem',color:'var(--text-secondary)',marginTop:'4px'}},e(Icon,{name:'schedule',size:'16px',style:{verticalAlign:'middle'}}),' ',new Date(b.showTime).toLocaleString('en-IN')),
        e('div',{className:'flex-between mt-2'},
          e('span',{style:{fontWeight:700,color:'var(--accent)'}},'₹',b.totalAmount),
          b.status==='PENDING'&&e('button',{className:'btn btn-danger btn-sm',onClick:()=>cancelBooking(b.id)},'Cancel')
        )
      )
    ))
  );
}

// LOGIN
function LoginPage({navigate}){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const {login}=useAuth();
  const submit=async(ev)=>{
    ev.preventDefault();setLoading(true);setError('');
    try{await login(email,password);navigate('home')}catch(err){setError(err.message);setLoading(false)}
  };
  return e('div',{className:'flex-center',style:{minHeight:'80vh',padding:'2rem'}},
    e('div',{className:'glass-card fade-in',style:{maxWidth:440,width:'100%'}},
      e('div',{className:'text-center mb-3'},
        e('h2',{style:{fontSize:'1.8rem',fontWeight:800}},'Welcome Back'),
        e('p',{style:{color:'var(--text-muted)'}},'Sign in to your account')
      ),
      error&&e('div',{className:'alert alert-error'},error),
      e('form',{onSubmit:submit},
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Email'),e('input',{className:'form-input',type:'email',value:email,onChange:ev=>setEmail(ev.target.value),required:true,placeholder:'you@example.com'})),
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Password'),e('input',{className:'form-input',type:'password',value:password,onChange:ev=>setPassword(ev.target.value),required:true,placeholder:'••••••••'})),
        e('button',{type:'submit',className:'btn btn-primary btn-lg',style:{width:'100%'},disabled:loading},loading?'Signing in...':'Sign In')
      ),
      e('div',{className:'divider'}),
      e('div',{className:'text-center'},
        e('span',{style:{color:'var(--text-muted)',fontSize:'0.9rem'}},"Don't have an account? "),
        e('a',{href:'#',onClick:ev=>{ev.preventDefault();navigate('register')},style:{fontWeight:600}},'Sign Up')
      ),
      e('div',{className:'alert alert-info',style:{marginTop:'1rem'}},
        e('div',null,
          e('p',{style:{fontWeight:600,marginBottom:'4px'}},'Demo Credentials:'),
          e('p',{style:{fontSize:'0.8rem'}},'Admin: admin@bookmymovies.com / admin123'),
          e('p',{style:{fontSize:'0.8rem'}},'User: user@bookmymovies.com / user123')
        )
      )
    )
  );
}

// REGISTER
function RegisterPage({navigate}){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [phone,setPhone]=useState('');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const {register}=useAuth();
  const submit=async(ev)=>{
    ev.preventDefault();setLoading(true);setError('');
    try{await register(name,email,password,phone);navigate('home')}catch(err){setError(err.message);setLoading(false)}
  };
  return e('div',{className:'flex-center',style:{minHeight:'80vh',padding:'2rem'}},
    e('div',{className:'glass-card fade-in',style:{maxWidth:440,width:'100%'}},
      e('div',{className:'text-center mb-3'},
        e('h2',{style:{fontSize:'1.8rem',fontWeight:800}},'Create Account'),
        e('p',{style:{color:'var(--text-muted)'}},'Join BookMyMovies today')
      ),
      error&&e('div',{className:'alert alert-error'},error),
      e('form',{onSubmit:submit},
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Full Name'),e('input',{className:'form-input',value:name,onChange:ev=>setName(ev.target.value),required:true,placeholder:'John Doe'})),
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Email'),e('input',{className:'form-input',type:'email',value:email,onChange:ev=>setEmail(ev.target.value),required:true,placeholder:'you@example.com'})),
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Phone'),e('input',{className:'form-input',value:phone,onChange:ev=>setPhone(ev.target.value),placeholder:'+91 98765 43210'})),
        e('div',{className:'form-group'},e('label',{className:'form-label'},'Password'),e('input',{className:'form-input',type:'password',value:password,onChange:ev=>setPassword(ev.target.value),required:true,minLength:6,placeholder:'Min 6 characters'})),
        e('button',{type:'submit',className:'btn btn-primary btn-lg',style:{width:'100%'},disabled:loading},loading?'Creating...':'Create Account')
      ),
      e('div',{className:'divider'}),
      e('div',{className:'text-center'},
        e('span',{style:{color:'var(--text-muted)',fontSize:'0.9rem'}},'Already have an account? '),
        e('a',{href:'#',onClick:ev=>{ev.preventDefault();navigate('login')},style:{fontWeight:600}},'Sign In')
      )
    )
  );
}

window.HomePage=HomePage;window.MoviesPage=MoviesPage;window.MovieDetailPage=MovieDetailPage;
window.SeatSelectionPage=SeatSelectionPage;window.PaymentPage=PaymentPage;window.ConfirmationPage=ConfirmationPage;
window.MyBookingsPage=MyBookingsPage;window.LoginPage=LoginPage;window.RegisterPage=RegisterPage;
