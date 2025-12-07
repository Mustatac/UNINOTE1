import React, { useState, useEffect } from "react";
import { CAFETERIA_MENUS } from "../constants";

export function ProfileSidebar({ user, stats, tokens, academicians, showProfile, onClose, onUpdateProfile, onPostAnnouncement, onClaimTokens, onError }) {
    const [editDays, setEditDays] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [newAnnouncement, setNewAnnouncement] = useState("");

    // Initialize academician data when sidebar opens
    useEffect(() => {
        if (showProfile && user.role === 'academician') {
            const myInfo = academicians.find(a => a.name === user.name);
            if (myInfo) {
                setEditDays(myInfo.days || "");
                setEditEmail(myInfo.email || "");
            }
        }
    }, [showProfile, user, academicians]);

    if (!showProfile) return null;

    const handleUpdateProfile = async () => {
        if (!editDays || !editEmail) return onError("Bilgileri doldurunuz");
        await onUpdateProfile({ days: editDays, email: editEmail });
    };

    const handlePostAnnouncement = async () => {
        if (!newAnnouncement) return onError("Duyuru boş olamaz");
        await onPostAnnouncement(newAnnouncement);
        setNewAnnouncement("");
    };

    return (
        <div style={{
            position: 'absolute',
            top: 50,
            right: 0,
            width: 300,
            background: 'white',
            color: 'black',
            border: '1px solid #ccc',
            boxShadow: '0 0 15px rgba(0,0,0,0.2)',
            padding: 20,
            zIndex: 100,
            borderRadius: 8
        }}>
            {user.role === 'student' ? (
                <>
                    <div style={{ textAlign: 'center', marginBottom: 20 }}>
                        <strong style={{ fontSize: '1.2em' }}>{user.name}</strong>
                    </div>
                    <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: 5 }}>İstatistikler</h4>
                    <p>Topl. Beğeni: <strong>{stats?.totalLikes || 0}</strong></p>
                    <p>Topl. İndirme: <strong>{stats?.totalDownloads || 0}</strong></p>
                    <p>Yüklenen: <strong>{stats?.totalUploads || 0}</strong></p>
                    <div style={{ background: '#f0f8ff', padding: 12, borderRadius: 5, marginTop: 10, border: '2px solid #007bff' }}>
                        <p style={{ margin: 0, fontSize: '1.1em', fontWeight: 'bold', color: '#007bff' }}>
                            💰 Mevcut Bakiye: {tokens} Token
                        </p>
                    </div>

                    <div style={{ background: '#f8f9fa', padding: 10, borderRadius: 5, marginTop: 10 }}>
                        <p style={{ margin: '0 0 5px 0', fontSize: '0.9em', color: '#666' }}>
                            Kazanç Detayları:
                        </p>
                        <p style={{ margin: 0, color: stats?.flaggedCount > 0 ? 'red' : 'green', fontWeight: 'bold', fontSize: '0.95em' }}>
                            Toplam Kazanılan: {stats?.totalTokens?.toFixed(2) || '0.00'} Token
                        </p>
                        {stats?.flaggedCount > 0 && <small style={{ color: 'red', display: 'block', marginTop: 5 }}>⚠️ Ceza (-%20) uygulandı!</small>}
                        <button
                            onClick={onClaimTokens}
                            style={{
                                width: '100%',
                                marginTop: 10,
                                padding: '8px 12px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: 5,
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '0.9em',
                                transition: 'transform 0.2s, box-shadow 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = 'none';
                            }}
                        >
                            💰 Token Talep Et
                        </button>
                    </div>

                    <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: 5, marginTop: 20 }}>
                        🍽️ Günün Menüsü ({new Date().toLocaleDateString('en-US', { weekday: 'long' })})
                    </h4>
                    <div style={{ background: '#fff3cd', padding: 10, borderRadius: 5, fontSize: '0.9em' }}>
                        {(() => {
                            const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                            const menu = CAFETERIA_MENUS[day] || { main: "Bilinmiyor", side: "-" };
                            return (
                                <>
                                    <strong>Ana Yemek:</strong> {menu.main}<br />
                                    <strong>Yan:</strong> {menu.side}
                                </>
                            );
                        })()}
                    </div>

                    <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: 5, marginTop: 20 }}>Akademisyen İletişim</h4>
                    <ul style={{ paddingLeft: 0, listStyle: 'none', fontSize: '0.85em' }}>
                        {academicians.map((a, i) => (
                            <li key={i} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid #f0f0f0' }}>
                                <strong>{a.name}</strong><br />
                                <span style={{ color: '#666' }}>📧 {a.email}</span><br />
                                <span style={{ color: '#666' }}>🕒 {a.days}</span>
                            </li>
                        ))}
                    </ul>

                    <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: 5, marginTop: 20 }}>📢 Kulüp Duyurusu Yap</h4>
                    <textarea
                        placeholder="Duyuru metni..."
                        value={newAnnouncement}
                        onChange={e => setNewAnnouncement(e.target.value)}
                        style={{ width: '100%', height: 60, marginBottom: 10, padding: 8 }}
                    />
                    <button
                        onClick={handlePostAnnouncement}
                        style={{ width: '100%', padding: 10, background: '#17a2b8', color: 'white', border: 'none', cursor: 'pointer' }}
                    >
                        Yayınla
                    </button>
                </>
            ) : (
                <>
                    {/* ACADEMICIAN PROFILE EDIT */}
                    <div style={{ textAlign: 'center', marginBottom: 20 }}>
                        <strong style={{ fontSize: '1.2em' }}>{user.title} {user.name}</strong>
                    </div>
                    <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: 5 }}>Profili Düzenle</h4>
                    <label style={{ display: 'block', fontSize: '0.9em', marginBottom: 5 }}>Görüşme Günleri:</label>
                    <input
                        value={editDays}
                        onChange={e => setEditDays(e.target.value)}
                        style={{ width: '100%', padding: 8, marginBottom: 10, boxSizing: 'border-box' }}
                    />

                    <label style={{ display: 'block', fontSize: '0.9em', marginBottom: 5 }}>E-posta:</label>
                    <input
                        value={editEmail}
                        onChange={e => setEditEmail(e.target.value)}
                        style={{ width: '100%', padding: 8, marginBottom: 10, boxSizing: 'border-box' }}
                    />

                    <button
                        onClick={handleUpdateProfile}
                        style={{ width: '100%', padding: 10, background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}
                    >
                        Kaydet / Güncelle
                    </button>
                </>
            )}
            <button
                onClick={onClose}
                style={{ marginTop: 10, width: '100%', padding: 8, cursor: 'pointer' }}
            >
                Kapat
            </button>
        </div>
    );
}
