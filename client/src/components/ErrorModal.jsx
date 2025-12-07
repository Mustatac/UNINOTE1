import React from "react";

export function ErrorModal({ message, onClose }) {
    if (!message) return null;

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 9999,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
            onClick={onClose}
        >
            <div
                style={{
                    background: 'white',
                    padding: 30,
                    borderRadius: 12,
                    maxWidth: 400,
                    width: '80%',
                    textAlign: 'center',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ fontSize: '3em', marginBottom: 10 }}>⚠️</div>
                <h3 style={{ margin: '0 0 10px 0', color: '#dc3545' }}>Hata / Uyarı</h3>
                <p style={{ fontSize: '1.1em', color: '#555' }}>{message}</p>
                <button
                    onClick={onClose}
                    style={{
                        marginTop: 20,
                        padding: '10px 25px',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: '1em',
                        fontWeight: 'bold'
                    }}
                >
                    Kapat
                </button>
            </div>
        </div>
    );
}
