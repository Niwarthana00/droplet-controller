import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ApiKeyInput from './components/ApiKeyInput';
import DropletCard from './components/DropletCard';
import './index.css';

const API_BASE_URL = 'http://localhost:3001/api';

function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('do_api_key') || '');
  const [droplets, setDroplets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({}); // { dropletId: bool }
  const [error, setError] = useState('');

  useEffect(() => {
    if (apiKey) {
      fetchDroplets();
    }
  }, [apiKey]);

  const fetchDroplets = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_BASE_URL}/droplets`, {
        headers: { Authorization: `Bearer ${apiKey}` }
      });
      setDroplets(response.data.droplets);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch droplets. Check your API Key or Network.');
      if (err.response && err.response.status === 401) {
        setApiKey(''); // Invalid key
        localStorage.removeItem('do_api_key');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKey = (key) => {
    setApiKey(key);
    localStorage.setItem('do_api_key', key);
  };

  const handleLogout = () => {
    setApiKey('');
    setDroplets([]);
    localStorage.removeItem('do_api_key');
  };

  const togglePower = async (droplet) => {
    const isOnline = droplet.status === 'active';
    const actionType = isOnline ? 'power_off' : 'power_on'; // or 'shutdown' for graceful
    // NOTE: 'power_off' is hard power off. 'shutdown' is graceful.
    // Let's use 'shutdown' if online, but if it fails or user wants hard off, maybe power_off.
    // For simplicity, let's try 'power_off' as requested "on off".
    // Actually, DigitalOcean recommends shutdown. Let's stick to the plan's 'power_off' for now or 'shutdown'.
    // The user said "on off", usually implies power button.

    // Let's use hard power_off/on for immediate effect, or shutdown if preferred.
    // I'll stick to 'power_off' as per the simplified plan, but 'shutdown' is safer.
    // I will use 'power_off' for "turning off" to be sure it goes off. The plan said "power_off".

    setActionLoading(prev => ({ ...prev, [droplet.id]: true }));
    try {
      await axios.post(`${API_BASE_URL}/droplets/${droplet.id}/action`, {
        type: actionType
      }, {
        headers: { Authorization: `Bearer ${apiKey}` }
      });

      // Refresh list after a delay to show new status
      setTimeout(fetchDroplets, 2000);
    } catch (err) {
      console.error(err);
      alert(`Failed to ${actionType} droplet.`);
    } finally {
      setActionLoading(prev => ({ ...prev, [droplet.id]: false }));
    }
  };

  if (!apiKey) {
    return <ApiKeyInput onSave={handleSaveKey} />;
  }

  return (
    <div className="app-container">
      <header>
        <h1>My Droplets</h1>
        <button className="logout-btn" onClick={handleLogout}>Change Key</button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="refresh-bar">
        <button onClick={fetchDroplets} disabled={loading} className="refresh-btn">
          {loading ? 'Refreshing...' : 'Refresh List'}
        </button>
      </div>

      <div className="droplet-grid">
        {droplets.map(droplet => (
          <DropletCard
            key={droplet.id}
            droplet={droplet}
            onTogglePower={togglePower}
            isLoading={actionLoading[droplet.id]}
          />
        ))}
        {!loading && droplets.length === 0 && (
          <p className="no-droplets">No droplets found.</p>
        )}
      </div>
    </div>
  );
}

export default App;
