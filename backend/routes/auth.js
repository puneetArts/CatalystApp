const express = require('express');
const router = express.Router();
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const USERS_FILE = './data/users.json';
const SECRET_KEY = 'your_secret_key';

// helper to read/write JSON
function readJSON(file) { return JSON.parse(fs.readFileSync(file, 'utf-8')); }
function writeJSON(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2)); }

// Signup
router.post('/signup', async (req, res) => {
  const { btId, name, email, password } = req.body;
  if(!btId || !name || !email || !password) return res.status(400).json({error:'Missing fields'});

  let users = readJSON(USERS_FILE);
  if(users.find(u=>u.btId===btId || u.email===email)) return res.status(400).json({error:'User already exists'});

  const hashed = await bcrypt.hash(password, 10);
  const newUser = { btId, name, email, password:hashed };
  users.push(newUser);
  writeJSON(USERS_FILE, users);

  const token = jwt.sign({btId}, SECRET_KEY, {expiresIn:'1d'});
  res.json({message:'User created', token});
});

// Login
router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  let users = readJSON(USERS_FILE);
  const user = users.find(u=>u.email===email);
  if(!user) return res.status(400).json({error:'Invalid credentials'});

  const match = await bcrypt.compare(password, user.password);
  if(!match) return res.status(400).json({error:'Invalid credentials'});

  const token = jwt.sign({btId:user.btId}, SECRET_KEY, {expiresIn:'1d'});
  res.json({message:'Login success', token});
});

module.exports = router;
