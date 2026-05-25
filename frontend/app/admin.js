const eA = React.createElement;
const { useState, useEffect } = React;

function AdminDashboard({navigate}){
  const [stats,setStats]=useState(null);
  const [movies,setMovies]=useState([]);
  const [loading,setLoading]=useState(true);
  const {isAdmin}=useAuth();
  useEffect(()=>{
    Promise.all([adminAPI.dashboard().catch(()=>({data:null})),movieAPI.getAll().catch(()=>({data:[]}))])
      .then(([s,m])=>{setStats(s.data);setMovies(m.data||[]);setLoading(false)});
  },[]);
  if(!isAdmin) return eA('div',{className:'container section text-center'},eA('h2',null,'Access Denied'),eA('p',{className:'text-muted mt-2'},'Admin privileges required'));
  if(loading) return eA(Loading);
  return eA('div',{className:'container section fade-in'},
    eA('h2',{className:'section-title'},'🛠️ Admin Dashboard'),
    eA('p',{className:'section-subtitle'},'Manage movies, theaters, and bookings'),
    stats&&eA('div',{className:'grid grid-4',style:{marginBottom:'2rem'}},
      eA('div',{className:'stat-card'},eA('div',{className:'stat-icon purple'},eA(Icon,{name:'movie'})),eA('div',null,eA('div',{className:'stat-value'},stats.totalMovies||0),eA('div',{className:'stat-label'},'Movies'))),
      eA('div',{className:'stat-card'},eA('div',{className:'stat-icon pink'},eA(Icon,{name:'theaters'})),eA('div',null,eA('div',{className:'stat-value'},stats.totalTheaters||0),eA('div',{className:'stat-label'},'Theaters'))),
      eA('div',{className:'stat-card'},eA('div',{className:'stat-icon gold'},eA(Icon,{name:'confirmation_number'})),eA('div',null,eA('div',{className:'stat-value'},stats.totalBookings||0),eA('div',{className:'stat-label'},'Bookings'))),
      eA('div',{className:'stat-card'},eA('div',{className:'stat-icon green'},eA(Icon,{name:'payments'})),eA('div',null,eA('div',{className:'stat-value'},'₹'+(stats.totalRevenue||0)),eA('div',{className:'stat-label'},'Revenue')))
    ),
    eA('h3',{className:'fw-700 mb-2'},'Movies ('+movies.length+')'),
    eA('div',{className:'table-container'},
      eA('table',null,
        eA('thead',null,eA('tr',null,eA('th',null,'ID'),eA('th',null,'Title'),eA('th',null,'Genre'),eA('th',null,'Language'),eA('th',null,'Duration'),eA('th',null,'Rating'))),
        eA('tbody',null,movies.map(m=>
          eA('tr',{key:m.id},
            eA('td',null,m.id),
            eA('td',{style:{fontWeight:600}},m.title),
            eA('td',null,eA('span',{className:'chip chip-primary'},m.genre)),
            eA('td',null,m.language),
            eA('td',null,m.durationMinutes+'m'),
            eA('td',null,m.rating>0?m.rating.toFixed(1):'—')
          )
        ))
      )
    )
  );
}
window.AdminDashboard=AdminDashboard;
