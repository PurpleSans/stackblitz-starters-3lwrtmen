import { getSession } from './supabase-client.js';

export async function requireAuth() {
    const session = await getSession();
    if (!session) {
        const isRoot = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || !window.location.pathname.includes('/pages/');
        window.location.href = isRoot ? './pages/auth.html' : './auth.html';
        return false;
    }
    return true;
}

export async function redirectIfAuthed() {
    const session = await getSession();
    if (session) {
        const isRoot = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || !window.location.pathname.includes('/pages/');
        window.location.href = isRoot ? './index.html' : '../index.html';
    }
}
