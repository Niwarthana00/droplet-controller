import React from 'react';

const DropletCard = ({ droplet, onTogglePower, isLoading }) => {
    const isOnline = droplet.status === 'active';

    return (
        <div className={`droplet-card ${isOnline ? 'online' : 'offline'}`}>
            <div className="status-indicator"></div>
            <h3>{droplet.name}</h3>
            <div className="details">
                <p>IP: {droplet.networks.v4[0]?.ip_address || 'N/A'}</p>
                <p>Memory: {droplet.memory}MB</p>
                <p>Disk: {droplet.disk}GB</p>
                <p>Region: {droplet.region.slug}</p>
            </div>
            <div className="actions">
                <button
                    className={`power-btn ${isOnline ? 'stop' : 'start'}`}
                    onClick={() => onTogglePower(droplet)}
                    disabled={isLoading}
                >
                    {isLoading ? 'Processing...' : (isOnline ? 'Power Off' : 'Power On')}
                </button>
            </div>
        </div>
    );
};

export default DropletCard;
