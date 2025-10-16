const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('token') || null;

// Simple client-side page router
const pages = {
  '/': homePage,
  '/login': loginPage,
  '/signup': signupPage,
  '/tickets': ticketsPage
};

function navigate(path){
  if(!(path in pages)) path = '/';
  const root = document.getElementById('page-root');
  root.innerHTML = '';
  const el = pages[path]();
  root.appendChild(el);
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active', a.getAttribute('href')===path));
  history.pushState({path}, '', path);
}

// Link clicks
document.addEventListener('click', e=>{
  const a = e.target.closest('a[data-link]');
  if(!a) return;
  e.preventDefault();
  navigate(a.getAttribute('href'));
});

// Popstate
window.addEventListener('popstate', e=>{
  navigate((e.state && e.state.path) || '/');
});

// ---------------- Pages ----------------
function homePage(){
  const div = document.createElement('div');
  div.className='page';
  div.innerHTML = `
    <h1>Welcome to Catalyst</h1>
    <p>Your student portal for IIIT Nagpur.</p>
    <a class="btn btn-primary" href="/tickets" data-link>My Tickets</a>
  `;
  return div;
}

function loginPage(){
  const div = document.createElement('div');
  div.className='page';
  div.innerHTML = `
    <h2>Login</h2>
    <input type="email" id="login-email" placeholder="Email">
    <input type="password" id="login-password" placeholder="Password">
    <button class="btn btn-primary" id="login-btn">Login</button>
  `;
  div.querySelector('#login-btn').addEventListener('click', async ()=>{
    const email = div.querySelector('#login-email').value;
    const password = div.querySelector('#login-password').value;
    const res = await fetch(`${API_URL}/auth/login`, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({email,password})
    });
    const data = await res.json();
    if(data.token){
      token = data.token;
      localStorage.setItem('token', token);
      alert('Login successful!');
      navigate('/');
    } else alert(data.error);
  });
  return div;
}

function signupPage(){
  const div = document.createElement('div');
  div.className='page';
  div.innerHTML = `
    <h2>Signup</h2>
    <input type="text" id="signup-btid" placeholder="BT ID">
    <input type="text" id="signup-name" placeholder="Name">
    <input type="email" id="signup-email" placeholder="Email">
    <input type="password" id="signup-password" placeholder="Password">
    <button class="btn btn-primary" id="signup-btn">Signup</button>
  `;
  div.querySelector('#signup-btn').addEventListener('click', async ()=>{
    const btId = div.querySelector('#signup-btid').value;
    const name = div.querySelector('#signup-name').value;
    const email = div.querySelector('#signup-email').value;
    const password = div.querySelector('#signup-password').value;

    const res = await fetch(`${API_URL}/auth/signup`, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({btId,name,email,password})
    });
    const data = await res.json();
    if(data.token){
      token = data.token;
      localStorage.setItem('token', token);
      alert('Signup successful!');
      navigate('/');
    } else alert(data.error);
  });
  return div;
}

function ticketsPage(){
  if(!token){
    alert('Please login first');
    navigate('/login');
    return document.createElement('div');
  }

  const div = document.createElement('div');
  div.className='page';
  div.innerHTML = `
    <h2>My Tickets</h2>
    <div id="ticket-form" class="card">
      <h3>Raise a Ticket</h3>
      <select id="ticket-category">
        <option value="">Select Category</option>
        <option>Academics</option>
        <option>Hostel</option>
        <option>Support</option>
        <option>Other</option>
      </select>
      <select id="ticket-urgency">
        <option value="">Select Urgency</option>
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <textarea id="ticket-desc" placeholder="Describe your issue"></textarea>
      <button class="btn btn-primary" id="ticket-submit">Submit Ticket</button>
    </div>
    <div id="ticket-list" style="margin-top:20px;"></div>
  `;

  // submit ticket
  div.querySelector('#ticket-submit').addEventListener('click', async ()=>{
    const category = div.querySelector('#ticket-category').value;
    const urgency = div.querySelector('#ticket-urgency').value;
    const description = div.querySelector('#ticket-desc').value;

    const res = await fetch(`${API_URL}/tickets`, {
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization':'Bearer '+token
      },
      body: JSON.stringify({category, urgency, description})
    });
    const data = await res.json();
    if(data.ticket){
      alert('Ticket submitted!');
      div.querySelector('#ticket-desc').value='';
      loadTickets();
    } else alert(data.error);
  });

  async function loadTickets(){
    const res = await fetch(`${API_URL}/tickets`, {
      headers:{'Authorization':'Bearer '+token}
    });
    const tickets = await res.json();
    const list = div.querySelector('#ticket-list');
    list.innerHTML = '';
    tickets.forEach(t=>{
      const card = document.createElement('div');
      card.className='card';
      card.innerHTML = `<h4>${t.category} - ${t.urgency}</h4><p>${t.description}</p><small>Status: ${t.status}</small>`;
      list.appendChild(card);
    });
  }

  loadTickets();
  return div;
}

// initialize
navigate(location.pathname);
