import axios from "axios";
import { API_BASE_URL } from "../constants";

export async function fetchNotes() {
    const res = await axios.get(`${API_BASE_URL}/notes`);
    return res.data;
}

export async function fetchAcademicians() {
    const res = await axios.get(`${API_BASE_URL}/academicians`);
    return res.data;
}

export async function fetchAnnouncements() {
    const res = await axios.get(`${API_BASE_URL}/announcements`);
    return res.data;
}

export async function initUser(userId) {
    const res = await axios.post(`${API_BASE_URL}/init-user`, { userId });
    return res.data;
}

export async function fetchUserBalance(userId) {
    const res = await axios.post(`${API_BASE_URL}/init-user`, { userId });
    return res.data.balance;
}

export async function uploadNote(formData) {
    const uploadRes = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    await axios.post(`${API_BASE_URL}/register-metadata`, uploadRes.data);
    return uploadRes.data;
}

export async function updateAcademician(data) {
    const res = await axios.post(`${API_BASE_URL}/update-academician`, data);
    return res.data;
}

export async function handleNoteAction(endpoint, payload) {
    const res = await axios.post(`${API_BASE_URL}/${endpoint}`, payload);
    return res.data;
}

export async function buyNote(userId, noteIndex, cost) {
    const res = await axios.post(`${API_BASE_URL}/buy-note`, { userId, noteIndex, cost });
    return res.data;
}

export async function buyDiscount(userId, cost, name) {
    const res = await axios.post(`${API_BASE_URL}/buy-discount`, { userId, cost, name });
    return res.data;
}

export async function postAnnouncement(title, content) {
    const res = await axios.post(`${API_BASE_URL}/announcement`, { title, content });
    return res.data;
}

export async function claimTokens(userId) {
    const res = await axios.post(`${API_BASE_URL}/claim-tokens`, { userId });
    return res.data;
}
