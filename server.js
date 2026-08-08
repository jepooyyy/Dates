const express = require('express');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON_API = process.env.PYTHON_API_URL || 'http://127.0.0.1:8000';
const ROOT_DIR = path.resolve(__dirname);
const CONFIG_PATH = path.join(ROOT_DIR, 'config.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(ROOT_DIR, 'public')));

app.get('/api/config', (req, res) => {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    const config = JSON.parse(raw);
    res.json({ ...config, pythonApiUrl: PYTHON_API });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load configuration.' });
  }
});

app.use('/api/fastapi', async (req, res) => {
  try {
    const url = `${PYTHON_API}${req.originalUrl.replace('/api/fastapi', '')}`;
    const method = req.method.toLowerCase();
    const options = {
      method,
      url,
      headers: { ...req.headers, host: new URL(PYTHON_API).host },
      data: req.body,
      params: req.query,
      timeout: 8000
    };
    const response = await axios(options);
    res.status(response.status).json(response.data);
  } catch (error) {
    const status = error.response?.status || 502;
    const message = error.response?.data || { error: 'FastAPI service unavailable.' };
    res.status(status).json(message);
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`HEART.EXE server running at http://localhost:${PORT}`);
  console.log(`Python backend expected at ${PYTHON_API}`);
});
