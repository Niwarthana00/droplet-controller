const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const DO_API_URL = 'https://api.digitalocean.com/v2';

app.use(cors());
app.use(express.json());

const checkApiKey = (req, res, next) => {

    const authHeader = req.headers.authorization;
    if (authHeader) {
        req.apiKey = authHeader.replace('Bearer ', '');
    } else if (process.env.DO_API_TOKEN) {
        req.apiKey = process.env.DO_API_TOKEN;
    }

    if (!req.apiKey) {
        return res.status(401).json({ error: 'API Token required' });
    }
    next();
};

const getClient = (apiKey) => {
    return axios.create({
        baseURL: DO_API_URL,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        }
    });
};

app.get('/api/droplets', checkApiKey, async (req, res) => {
    console.log(`[DEBUG] Received request for /api/droplets using Key: ${req.apiKey ? req.apiKey.substring(0, 5) + '...' : 'NONE'}`);
    try {
        const client = getClient(req.apiKey);
        const response = await client.get('/droplets?per_page=100');
        console.log(`[DEBUG] DigitalOcean Response Status: ${response.status}`);
        console.log(`[DEBUG] Found ${response.data.droplets.length} droplets.`);
        res.json(response.data);
    } catch (error) {
        console.error('[ERROR] Fetching droplets failed:', error.message);
        if (error.response) {
            console.error('[ERROR] Response Data:', JSON.stringify(error.response.data));
            console.error('[ERROR] Response Status:', error.response.status);
            console.error('[ERROR] Response Headers:', JSON.stringify(error.response.headers));
        }
        res.status(error.response ? error.response.status : 500).json({ error: 'Failed to fetch droplets' });
    }
});

app.post('/api/droplets/:id/action', checkApiKey, async (req, res) => {
    try {
        const { id } = req.params;
        const { type } = req.body; // 'power_on', 'power_off', 'shutdown'

        if (!['power_on', 'power_off', 'shutdown'].includes(type)) {
            return res.status(400).json({ error: 'Invalid action type' });
        }

        const client = getClient(req.apiKey);
        const response = await client.post(`/droplets/${id}/actions`, { type });
        res.json(response.data);
    } catch (error) {
        console.error(`Error performing ${req.body.type} on droplet ${req.params.id}:`, error.response ? error.response.data : error.message);
        res.status(error.response ? error.response.status : 500).json({ error: 'Action failed' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
