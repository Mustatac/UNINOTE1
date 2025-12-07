import React, { useState } from "react";
import { COURSES } from "../constants";

export function UploadForm({ user, onUpload, onError }) {
    const [file, setFile] = useState(null);
    const [course, setCourse] = useState("");
    const [credits, setCredits] = useState(3);

    const onCourseChange = (e) => {
        const selectedName = e.target.value;
        setCourse(selectedName);
        const found = COURSES.find(c => c.name === selectedName);
        if (found) {
            setCredits(found.credit);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return onError("Dosya seçiniz.");

        if (user.role === 'academician' && file.type !== 'application/pdf') {
            return onError("Sadece PDF yükleyebilirsiniz.");
        }

        if (file.size > 50 * 1024 * 1024) {
            return onError("Dosya boyutu 50MB'ı geçemez!");
        }

        if (user.role === 'student' && !course) return onError("Ders seçiniz.");

        await onUpload({ file, course, credits });

        // Reset form
        setFile(null);
        setCourse("");
        setCredits(3);
    };

    return (
        <form
            onSubmit={handleSubmit}
            style={{
                background: '#f9f9f9',
                color: 'black',
                padding: 20,
                borderRadius: 8,
                marginBottom: 20,
                borderTop: user.role === 'academician' ? '5px solid #d63384' : '5px solid #007bff'
            }}
        >
            <h3>{user.role === 'academician' ? 'Akademisyen Not Paylaşımı (PDF)' : 'Not Yükle (Öğrenci)'}</h3>

            {user.role === 'student' && (
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                    <select style={{ flex: 1, padding: 8 }} value={course} onChange={onCourseChange}>
                        <option value="">-- Ders Seç --</option>
                        {COURSES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </select>
                    <input
                        style={{ flex: 1, padding: 8, background: '#eee' }}
                        type="number"
                        value={credits}
                        readOnly
                        placeholder="Kredi"
                    />
                </div>
            )}

            <div style={{ marginBottom: 10 }}>
                <input
                    type="file"
                    accept={user.role === 'academician' ? "application/pdf" : "*"}
                    onChange={e => setFile(e.target.files[0])}
                />
                {user.role === 'academician' && (
                    <small style={{ display: 'block', marginTop: 5, color: 'gray' }}>
                        Sadece .pdf dosyaları kabul edilir.
                    </small>
                )}
            </div>
            <button style={{ padding: '10px 20px', cursor: 'pointer' }} type="submit">
                Yükle
            </button>
        </form>
    );
}
