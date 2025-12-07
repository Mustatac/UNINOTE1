import React, { useState, useEffect } from "react";
import { Login } from "./components/Login";
import { Header } from "./components/Header";
import { AnnouncementsSidebar } from "./components/AnnouncementsSidebar";
import { ProfileSidebar } from "./components/ProfileSidebar";
import { UploadForm } from "./components/UploadForm";
import { NotesList } from "./components/NotesList";
import { ErrorModal } from "./components/ErrorModal";
import { Store } from "./components/Store";
import { calculateStats } from "./utils/statsCalculator";
import * as api from "./utils/api";

export function App() {
    const [user, setUser] = useState(null);
    const [notes, setNotes] = useState([]);
    const [academicians, setAcademicians] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [filter, setFilter] = useState("student");
    const [tokens, setTokens] = useState(0);
    const [purchasedNotes, setPurchasedNotes] = useState([]);
    const [purchasedDiscounts, setPurchasedDiscounts] = useState([]);
    const [showProfile, setShowProfile] = useState(false);
    const [showStore, setShowStore] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    // Load initial data
    useEffect(() => {
        loadNotes();
        loadAcademicians();
        loadAnnouncements();

        // Session Persistence
        const savedUser = localStorage.getItem('uninote_user');
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            loadUserData(parsedUser);
        }
    }, []);

    const loadNotes = async () => {
        try {
            const data = await api.fetchNotes();
            setNotes(data);
        } catch (e) {
            console.error(e);
        }
    };

    const loadAcademicians = async () => {
        try {
            const data = await api.fetchAcademicians();
            setAcademicians(data);
        } catch (e) {
            console.error(e);
        }
    };

    const loadAnnouncements = async () => {
        try {
            const data = await api.fetchAnnouncements();
            setAnnouncements(data);
        } catch (e) {
            console.error(e);
        }
    };

    const loadUserData = async (userData) => {
        try {
            const res = await api.initUser(userData.dbId);
            setTokens(res.balance);
            setPurchasedNotes(res.purchasedNotes);
            setPurchasedDiscounts(res.purchasedDiscounts);
        } catch (e) {
            console.error(e);
        }
    };

    const loadUserBalance = async () => {
        if (!user || user.role !== 'student') return;
        try {
            const balance = await api.fetchUserBalance(user.dbId);
            setTokens(balance);
        } catch (e) {
            console.error(e);
        }
    };

    const handleLogin = (userData) => {
        setUser(userData);
        localStorage.setItem('uninote_user', JSON.stringify(userData));
        loadUserData(userData);
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('uninote_user');
    };

    const handleUpload = async ({ file, course, credits }) => {
        const form = new FormData();
        form.append('file', file);
        form.append('course', user.role === 'academician' ? "Ders Notu (Akademisyen)" : course);
        form.append('credits', user.role === 'academician' ? 0 : credits);
        form.append('uploader_role', user.role);

        const displayInfo = user.role === 'student'
            ? `${user.name} (${user.id})`
            : `${user.title} ${user.name}`;
        form.append('uploader_address', displayInfo);
        form.append('uploader_id', user.dbId);

        try {
            await api.uploadNote(form);
            await loadNotes();
            alert("Yüklendi!");
        } catch (err) {
            if (err.response && err.response.data && err.response.data.error) {
                setErrorMsg(err.response.data.error);
            } else {
                setErrorMsg("Hata oluştu. Lütfen tekrar deneyin.");
            }
        }
    };

    const handleNoteAction = async (endpoint, payload, successMsg) => {
        try {
            const res = await api.handleNoteAction(endpoint, payload);
            if (res.ok) {
                await loadNotes();
                if (user && user.role === 'student') {
                    await loadUserBalance();
                }
                if (successMsg) alert(successMsg);
            } else if (res.error) {
                setErrorMsg(res.error);
            }
        } catch (e) {
            if (e.response && e.response.data && e.response.data.error) {
                setErrorMsg(e.response.data.error);
            } else {
                setErrorMsg("İşlem başarısız.");
            }
        }
    };

    const handleBuyNote = async (noteIndex, cost) => {
        if (tokens < cost) {
            return setErrorMsg(`Yetersiz Bakiye! Gereken: ${cost} Token`);
        }
        if (!confirm(`${cost} Token karşılığı bu notu satın almak istiyor musunuz?`)) return;

        try {
            const res = await api.buyNote(user.dbId, noteIndex, cost);
            if (res.ok) {
                setTokens(res.balance);
                setPurchasedNotes(prev => [...prev, noteIndex]);
                alert("Not Satın Alındı!");
            } else {
                setErrorMsg(res.error);
            }
        } catch (e) {
            setErrorMsg("Satın alma başarısız");
        }
    };

    const handlePurchaseDiscount = async (cost, name) => {
        try {
            const res = await api.buyDiscount(user.dbId, cost, name);
            if (res.ok) {
                setTokens(res.balance);
                setPurchasedDiscounts(prev => [...prev, res.discountItem]);
                alert(`Satın Alındı! Kodunuz: ${res.code}`);
            } else {
                setErrorMsg(res.error);
            }
        } catch (e) {
            setErrorMsg("Hata oluştu");
        }
    };

    const handleUpdateProfile = async ({ days, email }) => {
        try {
            await api.updateAcademician({ name: user.name, days, email });
            alert("Profil güncellendi");
            await loadAcademicians();
        } catch (e) {
            setErrorMsg("Güncelleme başarısız.");
        }
    };

    const handlePostAnnouncement = async (content) => {
        try {
            await api.postAnnouncement("Kulüp Duyurusu", content);
            alert("Duyuru yayınlandı!");
            await loadAnnouncements();
        } catch (e) {
            setErrorMsg("Hata oluştu");
        }
    };

    const handleClaimTokens = async () => {
        if (!user || user.role !== 'student') return;
        try {
            const res = await api.claimTokens(user.dbId);
            if (res.ok) {
                setTokens(res.newBalance);
                alert(`🎉 ${res.claimed.toFixed(2)} Token başarıyla talep edildi!`);
                await loadNotes(); // Reload to update stats
            } else if (res.error) {
                setErrorMsg(res.error);
            }
        } catch (e) {
            setErrorMsg("Token talebi başarısız.");
        }
    };

    const handleToggleProfile = () => {
        if (!showProfile && user.role === 'academician') {
            // Pre-populate academician data - handled in ProfileSidebar now
            const myInfo = academicians.find(a => a.name === user.name);
            // We'll pass this info directly
        }
        setShowProfile(!showProfile);
    };

    const stats = calculateStats(user, notes);

    // If not logged in, show login screen
    if (!user) {
        return (
            <>
                <Login onLogin={handleLogin} onError={setErrorMsg} />
                <ErrorModal message={errorMsg} onClose={() => setErrorMsg(null)} />
            </>
        );
    }

    // Authenticated View
    return (
        <div
            style={{
                minHeight: '100vh',
                background: darkMode ? 'linear-gradient(to top, #02202b, #054352)' : 'linear-gradient(to top, #a8d5ff, #e3f2fd)',
                color: darkMode ? 'white' : 'black',
                fontFamily: 'sans-serif',
                padding: '20px',
                transition: 'background 0.3s'
            }}
        >
            <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                {/* LEFT COLUMN: CLUB ANNOUNCEMENTS SIDEBAR */}
                {(user.role === 'student' || user.role === 'academician') && (
                    <AnnouncementsSidebar announcements={announcements} />
                )}

                {/* RIGHT COLUMN: MAIN CONTENT */}
                <div style={{ flex: 1, position: 'relative' }}>
                    {/* ERROR MODAL */}
                    <ErrorModal message={errorMsg} onClose={() => setErrorMsg(null)} />

                    {/* HEADER */}
                    <Header
                        user={user}
                        tokens={tokens}
                        darkMode={darkMode}
                        onToggleProfile={handleToggleProfile}
                        onLogout={handleLogout}
                        onToggleDarkMode={() => setDarkMode(!darkMode)}
                    />

                    {/* FILTER TABS */}
                    <div style={{ display: 'flex', marginBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.3)' }}>
                        <button
                            onClick={() => { setFilter('student'); setShowStore(false); }}
                            style={{
                                padding: '10px 20px',
                                background: filter === 'student' && !showStore ? '#007bff' : 'none',
                                color: darkMode || (filter === 'student' && !showStore) ? 'white' : 'black',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                borderBottom: filter === 'student' && !showStore ? '3px solid white' : 'none'
                            }}
                        >
                            Öğrenci Notları
                        </button>
                        <button
                            onClick={() => { setFilter('academician'); setShowStore(false); }}
                            style={{
                                padding: '10px 20px',
                                background: filter === 'academician' && !showStore ? '#007bff' : 'none',
                                color: darkMode || (filter === 'academician' && !showStore) ? 'white' : 'black',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                borderBottom: filter === 'academician' && !showStore ? '3px solid white' : 'none'
                            }}
                        >
                            Akademisyen Notları
                        </button>
                        {user.role === 'student' && (
                            <button
                                onClick={() => setShowStore(true)}
                                style={{
                                    padding: '10px 20px',
                                    background: showStore ? '#007bff' : 'none',
                                    color: showStore ? 'white' : '#ffd700',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    borderBottom: showStore ? '3px solid white' : 'none',
                                    marginLeft: 'auto'
                                }}
                            >
                                🛒 Mağaza
                            </button>
                        )}
                    </div>

                    {/* PROFILE SIDEBAR (Overlay) */}
                    <ProfileSidebar
                        user={user}
                        stats={stats}
                        tokens={tokens}
                        academicians={academicians}
                        showProfile={showProfile}
                        onClose={() => setShowProfile(false)}
                        onUpdateProfile={handleUpdateProfile}
                        onPostAnnouncement={handlePostAnnouncement}
                        onClaimTokens={handleClaimTokens}
                        onError={setErrorMsg}
                    />

                    {/* UPLOAD FORM */}
                    {!showStore && (
                        <UploadForm user={user} onUpload={handleUpload} onError={setErrorMsg} />
                    )}

                    {/* NOTES LIST */}
                    {!showStore && (
                        <NotesList
                            notes={notes}
                            allNotes={notes}
                            user={user}
                            tokens={tokens}
                            purchasedNotes={purchasedNotes}
                            filter={filter}
                            darkMode={darkMode}
                            onDownload={(index) => handleNoteAction('download', { index })}
                            onBuyNote={handleBuyNote}
                            onLike={(index) => handleNoteAction('like', { index, userId: user.dbId })}
                            onVerify={(index) => handleNoteAction('verify', { index, verifierName: user.name }, "Not Doğrulandı!")}
                            onFlag={(index) => handleNoteAction('flag', { index, flaggerName: user.name }, "Kullanıcıya Ceza Puanı İşlendi.")}
                        />
                    )}

                    {/* STORE PAGE OVERLAY */}
                    {showStore && (
                        <Store
                            tokens={tokens}
                            purchasedDiscounts={purchasedDiscounts}
                            onClose={() => setShowStore(false)}
                            onPurchaseDiscount={handlePurchaseDiscount}
                            onError={setErrorMsg}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
