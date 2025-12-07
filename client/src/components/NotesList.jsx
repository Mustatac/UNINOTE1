import React from "react";

export function NotesList({ notes, allNotes, user, tokens, purchasedNotes, filter, darkMode, onDownload, onBuyNote, onLike, onVerify, onFlag }) {
    const displayedNotes = notes.filter(n => n.uploader_role === filter);

    return (
        <>
            <h3 style={{ color: darkMode ? 'white' : 'black' }}>
                {filter === 'student' ? 'Öğrenci Paylaşımları' : 'Akademisyen Notları'}
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                {displayedNotes.length === 0 && (
                    <li style={{ color: 'rgba(255,255,255,0.7)' }}>Bu kategoride henüz not yok.</li>
                )}
                {displayedNotes.map((n, i) => {
                    const noteIndex = allNotes.indexOf(n);

                    // Fixed owner check to handle both student and academician
                    const isOwner = user.role === 'student'
                        ? n.uploader_address.includes(user.id)
                        : n.uploader_address.includes(user.name);

                    const isPurchased = purchasedNotes.includes(noteIndex);
                    const canDownload = isOwner || isPurchased || user.role === 'academician';
                    const cost = Number(n.credits) >= 4 ? 8 : 4;

                    return (
                        <li
                            key={i}
                            style={{
                                padding: 15,
                                border: 'none',
                                borderRadius: 8,
                                background: n.isFlagged ? '#fff0f0' : 'white',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '5px',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}
                        >
                            <div style={{ fontWeight: 'bold', fontSize: '1.2em', color: '#333', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                {n.course}
                                {n.uploader_role === 'student' && n.isVerified && (
                                    <span title={`Doğrulayan: ${n.verifiedBy}`} style={{ color: '#007bff', fontSize: '1.2em' }}>🔵✓</span>
                                )}
                                {n.uploader_role === 'student' && n.isFlagged && (
                                    <span title="Bu not raporlandı!" style={{ color: 'red', fontSize: '1.2em' }}>⚠️</span>
                                )}
                                {n.uploader_role === 'academician' && (
                                    <span style={{ background: '#d63384', color: 'white', fontSize: '0.7em', padding: '2px 8px', borderRadius: 10, verticalAlign: 'middle' }}>
                                        🎓 Akademisyen Paylaşımı
                                    </span>
                                )}
                            </div>

                            <div style={{ color: '#666', fontSize: '0.9em' }}>
                                {n.credits > 0 ? `${n.credits} Kredi | ` : ''} Yükleyen: {n.uploader_address} | {new Date(n.timestamp || Date.now()).toLocaleDateString()}
                            </div>

                            {n.uploader_role === 'student' && n.isVerified && (
                                <div style={{ fontSize: '0.85em', color: '#007bff' }}>
                                    <strong>{n.verifiedBy}</strong> tarafından doğrulandı
                                </div>
                            )}
                            {n.uploader_role === 'student' && n.isFlagged && (
                                <div style={{ fontSize: '0.85em', color: 'red' }}>
                                    <strong>UYARI:</strong> Bu not şüpheli/hatalı olarak işaretlendi.
                                </div>
                            )}

                            <div style={{ marginTop: 10, display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                                {/* PURCHASE / DOWNLOAD LOGIC */}
                                {canDownload ? (
                                    <a
                                        href={n.url || `https://ipfs.io/ipfs/${n.cid}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={() => onDownload(noteIndex)}
                                        style={{ textDecoration: 'none', color: 'white', background: '#007bff', padding: '8px 12px', borderRadius: 4, fontSize: '0.9em' }}
                                    >
                                        ⬇ İndir ({n.downloads || 0})
                                    </a>
                                ) : (
                                    <button
                                        onClick={() => onBuyNote(noteIndex, cost)}
                                        style={{ background: '#28a745', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}
                                    >
                                        🛒 Satın Al ({cost} Token)
                                    </button>
                                )}

                                {/* Only show Preview for Academicians viewing Student Notes */}
                                {user.role === 'academician' && n.uploader_role === 'student' && (
                                    <a
                                        href={n.url || `https://ipfs.io/ipfs/${n.cid}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ textDecoration: 'none', color: 'black', background: '#e2e6ea', padding: '8px 12px', borderRadius: 4, fontSize: '0.9em' }}
                                    >
                                        👁️ Önizle
                                    </a>
                                )}

                                {/* Hide Like button on Academician Notes */}
                                {n.uploader_role !== 'academician' && (
                                    <button
                                        onClick={() => onLike(noteIndex)}
                                        style={{
                                            cursor: 'pointer',
                                            background: 'none',
                                            border: '1px solid #ff4081',
                                            color: '#ff4081',
                                            padding: '8px 12px',
                                            borderRadius: 4,
                                            opacity: (n.likedBy && n.likedBy.includes(user.dbId)) ? 0.5 : 1
                                        }}
                                        disabled={n.likedBy && n.likedBy.includes(user.dbId)}
                                    >
                                        ♥ Beğen ({n.likes || 0})
                                    </button>
                                )}

                                {/* Academician Actions on Student Notes */}
                                {user.role === 'academician' && n.uploader_role === 'student' && (
                                    <>
                                        {!n.isVerified && (
                                            <button
                                                onClick={() => onVerify(noteIndex)}
                                                style={{ cursor: 'pointer', background: '#28a745', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 4 }}
                                            >
                                                ✓ Doğrula
                                            </button>
                                        )}
                                        {!n.isFlagged && (
                                            <button
                                                onClick={() => onFlag(noteIndex)}
                                                style={{ cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 4 }}
                                            >
                                                ⚠️ Raporla (-%20)
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}
