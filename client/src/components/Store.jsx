import React from "react";

export function Store({ tokens, purchasedDiscounts, onClose, onPurchaseDiscount, onError }) {
    const handlePurchase = async (cost, name) => {
        if (tokens < cost) {
            return onError(`Yetersiz Bakiye! (${cost} Token)`);
        }
        await onPurchaseDiscount(cost, name);
    };

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, minHeight: '100vh', background: '#f8f9fa', color: 'black', padding: 20, zIndex: 50 }}>
            <button onClick={onClose} style={{ marginBottom: 20, padding: '10px 20px', cursor: 'pointer' }}>
                🔙 Geri Dön
            </button>
            <h2>🛒 Token Mağazası</h2>
            <p>Bakiye: <strong style={{ color: '#d63384' }}>{tokens} Token</strong></p>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {/* Product 1 */}
                <div style={{ background: 'white', padding: 20, borderRadius: 10, boxShadow: '0 5px 15px rgba(0,0,0,0.1)', width: 250 }}>
                    <h3>☕ %20 Kahve İndirimi</h3>
                    <p>Kampüs Kafe'de geçerli.</p>
                    <button
                        onClick={() => handlePurchase(5, "Kahve İndirimi")}
                        style={{ width: '100%', padding: 10, background: '#007bff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                        Satın Al (5 Token)
                    </button>
                </div>

                {/* Product 2 */}
                <div style={{ background: 'white', padding: 20, borderRadius: 10, boxShadow: '0 5px 15px rgba(0,0,0,0.1)', width: 250 }}>
                    <h3>📚 %15 Kırtasiye İndirimi</h3>
                    <p>Kampüs Kırtasiye'de geçerli.</p>
                    <button
                        onClick={() => handlePurchase(8, "Kırtasiye İndirimi")}
                        style={{ width: '100%', padding: 10, background: '#007bff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                        Satın Al (8 Token)
                    </button>
                </div>
            </div>

            <h3 style={{ marginTop: 40, borderBottom: '1px solid #ccc', paddingBottom: 10 }}>🎭 Kulüp Etkinlikleri & Biletler</h3>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {/* Event Ticket 1 */}
                <div style={{ background: '#fff3cd', padding: 20, borderRadius: 10, boxShadow: '0 5px 15px rgba(0,0,0,0.1)', width: 250, border: '1px solid #ffeeba' }}>
                    <h3>🎆 Bahar Şenliği</h3>
                    <p>VIP Giriş Bileti İndirimi (%50)</p>
                    <button
                        onClick={() => handlePurchase(10, "Bahar Şenliği İndirimi")}
                        style={{ width: '100%', padding: 10, background: '#ffc107', color: 'black', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Satın Al (10 Token)
                    </button>
                </div>

                {/* Event Ticket 2 */}
                <div style={{ background: '#d4edda', padding: 20, borderRadius: 10, boxShadow: '0 5px 15px rgba(0,0,0,0.1)', width: 250, border: '1px solid #c3e6cb' }}>
                    <h3>🎸 Rock Konseri</h3>
                    <p>Ön Sıra İndirimi (%20)</p>
                    <button
                        onClick={() => handlePurchase(15, "Rock Konseri İndirimi")}
                        style={{ width: '100%', padding: 10, background: '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Satın Al (15 Token)
                    </button>
                </div>
            </div>

            <h3 style={{ marginTop: 40 }}>🎟️ İndirim Kuponlarım</h3>
            <ul>
                {purchasedDiscounts.map((d, i) => (
                    <li key={i}>
                        <strong>{d.name}</strong> - Kod:{' '}
                        <span style={{ background: '#eee', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace', fontWeight: 'bold' }}>
                            {d.code}
                        </span>{' '}
                        ({new Date(d.date).toLocaleDateString()})
                    </li>
                ))}
            </ul>
        </div>
    );
}
