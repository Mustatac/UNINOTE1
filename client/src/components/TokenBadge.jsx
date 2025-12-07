import React from 'react';

export const TokenBadge = ({ role, tokens, darkMode }) => {
    if (role !== 'student') return null;
    return (
        <span style={{
            color: darkMode ? '#ffd700' : '#d63384',
            fontSize: '1.2em',
            fontWeight: 'bold',
            marginRight: 15,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
        }}>
            🪙 {tokens} Token
        </span>
    );
};
