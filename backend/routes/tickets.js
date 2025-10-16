const express = require('express');
const router = express.Router();
const fs = require('fs');
const jwt = require('jsonwebtoken');

const TICKETS_FILE = './data/tickets.json';
const SECRET_KEY = 'your_secret_key';

function readJSON(file){ return JSON.parse(fs.readFileSync(file,'utf-8')); }
function writeJSON(file,data){ fs.writeFileSync(file, JSON.stringify(data,null,2)); }

// Middleware to check JWT
function authMiddleware(req,res,next){
  const token = req.headers['authorization']?.split(' ')[1];
  if(!token) return res.status(401).json({error:'No token'});
  try{
    req.user = jwt.verify(token, SECRET_KEY);
    next();
  } catch(e){ return res.status(401).json({error:'Invalid token'}) }
}

// Create ticket
router.post('/', authMiddleware, (req,res)=>{
  const { category, urgency, description } = req.body;
  if(!category || !urgency || !description) return res.status(400).json({error:'Missing fields'});

  let tickets = readJSON(TICKETS_FILE);
  const newTicket = {
    id: tickets.length+1,
    btId: req.user.btId,
    category,
    urgency,
    description,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  tickets.push(newTicket);
  writeJSON(TICKETS_FILE, tickets);
  res.json({message:'Ticket created', ticket:newTicket});
});

// Get tickets for user
router.get('/', authMiddleware, (req,res)=>{
  let tickets = readJSON(TICKETS_FILE);
  const userTickets = tickets.filter(t=>t.btId===req.user.btId);
  res.json(userTickets);
});

module.exports = router;
