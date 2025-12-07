import React, { useState } from "react";

export function Login({ onLogin, onError }) {
    const [stuName, setStuName] = useState("");
    const [stuId, setStuId] = useState("");
    const [acaName, setAcaName] = useState("");
    const [acaTitle, setAcaTitle] = useState("");

    const handleStudentLogin = () => {
        if (stuName && stuId) {
            const user = { name: stuName, id: stuId, role: 'student', dbId: stuId };
            onLogin(user);
        } else {
            onError("Bilgileri giriniz");
        }
    };

    const handleAcademicianLogin = () => {
        if (acaName && acaTitle) {
            const user = { name: acaName, title: acaTitle, role: 'academician', dbId: acaName };
            onLogin(user);
        } else {
            onError("Bilgileri giriniz");
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(to top, #02202b, #054352)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: 'sans-serif'
        }}>
            <style>
                {`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(50px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
            </style>

            <h1 style={{
                color: 'white',
                fontSize: '5em',
                marginBottom: '40px',
                letterSpacing: '5px',
                fontWeight: '800',
                textShadow: '0 4px 10px rgba(0,0,0,0.3)',
                animation: 'fadeInUp 0.8s ease-out'
            }}>UNINOTE</h1>

            <div style={{
                display: 'flex',
                gap: '30px',
                alignItems: 'stretch',
                maxWidth: '1000px',
                width: '90%',
                animation: 'fadeInUp 1s ease-out 0.2s backwards'
            }}>
                {/* STUDENT LOGIN */}
                <div style={{ flex: 1, border: 'none', padding: 40, borderRadius: 15, background: 'rgba(230,242,255,0.95)', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ color: '#007bff', textAlign: 'center', marginTop: 0, marginBottom: 20 }}>Öğrenci Girişi</h2>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <input
                            style={{ width: '100%', padding: 15, marginBottom: 15, borderRadius: 8, border: '1px solid #ddd', background: '#f8f9fa', fontSize: '1em' }}
                            placeholder="Ad Soyad"
                            value={stuName}
                            onChange={e => setStuName(e.target.value)}
                        />
                        <input
                            style={{ width: '100%', padding: 15, marginBottom: 20, borderRadius: 8, border: '1px solid #ddd', background: '#f8f9fa', fontSize: '1em' }}
                            placeholder="Öğrenci No"
                            value={stuId}
                            onChange={e => setStuId(e.target.value)}
                        />
                        <button
                            style={{ width: '100%', padding: 15, background: '#007bff', color: 'white', border: 'none', cursor: 'pointer', borderRadius: 8, fontWeight: 'bold', fontSize: '1.2em', transition: '0.3s' }}
                            onClick={handleStudentLogin}
                        >
                            Giriş Yap
                        </button>
                    </div>
                </div>

                {/* ACADEMICIAN LOGIN */}
                <div style={{ flex: 1, border: 'none', padding: 40, borderRadius: 15, background: 'rgba(255,240,245,0.95)', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ color: '#d63384', textAlign: 'center', marginTop: 0, marginBottom: 20 }}>Akademisyen Girişi</h2>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <input
                            style={{ width: '100%', padding: 15, marginBottom: 15, borderRadius: 8, border: '1px solid #ddd', background: '#fff', fontSize: '1em' }}
                            placeholder="Ad Soyad"
                            value={acaName}
                            onChange={e => setAcaName(e.target.value)}
                        />
                        <input
                            style={{ width: '100%', padding: 15, marginBottom: 20, borderRadius: 8, border: '1px solid #ddd', background: '#fff', fontSize: '1em' }}
                            placeholder="Unvan (Örn: Prof. Dr.)"
                            value={acaTitle}
                            onChange={e => setAcaTitle(e.target.value)}
                        />
                        <button
                            style={{ width: '100%', padding: 15, background: '#d63384', color: 'white', border: 'none', cursor: 'pointer', borderRadius: 8, fontWeight: 'bold', fontSize: '1.2em', transition: '0.3s' }}
                            onClick={handleAcademicianLogin}
                        >
                            Giriş Yap
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
