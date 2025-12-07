import React from "react";

export function AnnouncementsSidebar({ announcements }) {
    return (
        <div style={{ width: 280, flexShrink: 0, background: 'white', borderRadius: 8, padding: 15, boxShadow: '0 5px 15px rgba(0,0,0,0.1)', minHeight: '80vh' }}>
            <h4 style={{ borderBottom: '2px solid #007bff', paddingBottom: 5, color: '#007bff', marginTop: 0 }}>📢 Kulüp Duyuruları</h4>
            {announcements.map((a, i) => (
                <div key={i} style={{ marginBottom: 15, borderBottom: '1px solid #eee', paddingBottom: 10 }}>
                    <strong style={{ color: '#333' }}>{a.title}</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.9em', color: '#666' }}>{a.content}</p>
                </div>
            ))}
        </div>
    );
}
