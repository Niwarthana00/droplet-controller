import React, { useState } from 'react';

const ApiKeyInput = ({ onSave }) => {
    const [key, setKey] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (key.trim()) {
            onSave(key.trim());
        }
    };

    return (
        <div className="api-key-container">
            <h2>DigitalOcean Controller</h2>
            <p>Enter your Personal Access Token to manage droplets.</p>
            <form onSubmit={handleSubmit}>
                <input
                    type="password"
                    placeholder="dop_v1_..."
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    className="api-input"
                />
                <button type="submit" className="save-btn">Start</button>
            </form>
        </div>
    );
};

export default ApiKeyInput;
