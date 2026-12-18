const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
const PYTHON_URL = 'http://localhost:5001';
const HISTORY_FILE = path.join(__dirname, 'history.csv');

function ensureHistoryFile() {
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, 'timestamp,num1,num2,operation,result\n');
  }
}

function logHistory(entry) {
  ensureHistoryFile();
  const timestamp = new Date().toISOString();
  const line = `${timestamp},${entry.num1},${entry.num2},${entry.operation},"${String(entry.result).replace(/"/g, '""')}"\n`;
  fs.appendFileSync(HISTORY_FILE, line);
}

app.get('/hello', (req, res) => {
  res.json({ message: 'Hello from Node.js Gateway!' });
});

app.post('/api/calculate', async (req, res) => {
  console.log('Node.js received:', req.body);

  try {
    const pythonResponse = await axios.post(`${PYTHON_URL}/calculate`, req.body);

    logHistory({
      num1: req.body.num1 ?? '',
      num2: req.body.num2 ?? '',
      operation: req.body.operation ?? 'unknown',
      result: pythonResponse.data.result ?? 'n/a'
    });

    res.json({
      gateway_message: 'Node.js successfully aggregated the data!',
      python_result: pythonResponse.data,
      history_saved: true
    });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({
      error: 'Failed to reach Python service. Is it running on port 5001?'
    });
  }
});

app.get('/api/status', async (req, res) => {
  try {
    const ping = await axios.get(`${PYTHON_URL}/ping`);
    res.json({
      gateway: 'Node.js is running',
      python: ping.data
    });
  } catch (error) {
    res.status(500).json({
      gateway: 'Node.js is running',
      python: 'Python is NOT reachable'
    });
  }
});

app.get('/api/history', (req, res) => {
  ensureHistoryFile();
  const rows = fs.readFileSync(HISTORY_FILE, 'utf8').trim();
  res.json({ file: HISTORY_FILE, rows: rows ? rows.split('\n') : [] });
});

app.delete('/api/history', (req, res) => {
  fs.writeFileSync(HISTORY_FILE, 'timestamp,num1,num2,operation,result\n');
  res.json({ cleared: true });
});

app.listen(PORT, () => {
  console.log(`Node.js Gateway: http://localhost:${PORT}`);
  console.log(`Python URL: ${PYTHON_URL}`);
});
