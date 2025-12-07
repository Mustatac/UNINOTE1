import React from "react";
import { TokenBadge } from "./TokenBadge";

export function Header({ user, tokens, darkMode, onToggleProfile, onLogout, onToggleDarkMode }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TokenBadge role={user.role} tokens={tokens} darkMode={darkMode} />
                <span style={{ color: darkMode ? 'white' : 'black', fontSize: '1.2em', fontWeight: 'bold' }}>{user.name}</span>
                <button
                    onClick={onToggleProfile}
                    style={{ fontSize: '1.5em', background: 'none', border: 'none', cursor: 'pointer', padding: '5px' }}
                >
                    {user.role === 'student' ? '☰' : '👤'}
                </button>
                <button
                    onClick={onLogout}
                    style={{ padding: '8px 15px', borderRadius: 4, border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Çıkış
                </button>
                <button
                    onClick={onToggleDarkMode}
                    style={{ background: 'none', border: 'none', fontSize: '1.5em', cursor: 'pointer', marginLeft: 10 }}
                >
                    {darkMode ? '🌙' : '☀️'}
                </button>
            </div>
        </div>
    );
}
