class StudioSidebar extends HTMLElement {
    connectedCallback() {
        const currentPath = window.location.pathname;
        const isRoot = currentPath.endsWith('index.html') || currentPath === '/' || !currentPath.includes('/pages/');

        const prefix = isRoot ? './pages/' : './';
        const rootPrefix = isRoot ? './' : '../';

        const navHTML = `
            <div>
                <div class="flex items-center gap-3 px-2 py-3 mb-6">
                    <div class="p-2 bg-purple-600 rounded-lg text-white">
                        <i class="fa-solid fa-wand-magic-sparkles text-xl"></i>
                    </div>
                    <span class="font-bold text-xl tracking-wide bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">ZEN STUDIO</span>
                </div>

                <nav class="space-y-1">
                    <a href="${rootPrefix}index.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${isRoot ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-gauge w-5 text-center"></i> Dashboard
                    </a>
                    <a href="${prefix}image.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('image.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-image w-5 text-center"></i> Image Generator
                    </a>
                    <a href="${prefix}deep-dream.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('deep-dream.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-wand-magic-sparkles w-5 text-center"></i> Dream Engine
                    </a>
                    <a href="${prefix}chat.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('chat.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-comments w-5 text-center"></i> Character Chat
                    </a>
                    <a href="${prefix}body-editor.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('body-editor.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-compress w-5 text-center"></i> Body Editor
                    </a>
                    <a href="${prefix}face-swap.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('face-swap.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-wand-magic w-5 text-center"></i> Face Swap
                    </a>
                    <a href="${prefix}gallery.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('gallery.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-folder-open w-5 text-center"></i> My Gallery
                    </a>
                    <a href="${prefix}templates.html" class="flex items-center gap-3 px-3 py-2.5 rounded-lg ${currentPath.includes('templates.html') ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'} transition">
                        <i class="fa-solid fa-book-bookmark w-5 text-center"></i> Templates
                    </a>
                </nav>
            </div>

            <div class="space-y-3">
                <div class="p-3 bg-slate-800/30 border border-slate-700/50 rounded-xl">
                    <div class="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Free Engine Pool</span>
                        <span class="text-purple-400 font-bold">Unlimited</span>
                    </div>
                    <div class="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div class="bg-purple-500 h-full w-full"></div>
                    </div>
                </div>
                <div id="sidebarAuthWidget" class="p-3 bg-slate-800/30 border border-slate-700/50 rounded-xl">
                    <div class="flex items-center gap-2 text-xs text-slate-400">
                        <i class="fa-solid fa-spinner fa-spin"></i> Loading...
                    </div>
                </div>
            </div>
        `;

        this.innerHTML = `
            <button id="mobileMenuBtn" class="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-slate-800 rounded-lg border border-slate-700 text-slate-300" onclick="toggleMobileSidebar()">
                <i class="fa-solid fa-bars text-lg"></i>
            </button>
            <aside class="w-64 sidebar-bg h-full flex-col justify-between p-4 hidden md:flex">
                ${navHTML}
            </aside>
            <div id="mobileSidebar" class="fixed inset-0 z-40 bg-black/60 md:hidden" onclick="toggleMobileSidebar()">
                <aside class="w-64 sidebar-bg h-full flex-col justify-between p-4 pt-16" onclick="event.stopPropagation()">
                    ${navHTML}
                </aside>
            </div>
        `;

        this.loadAuthState();
    }

    async loadAuthState() {
        try {
            const module = await import(rootPrefixHelper() + 'js/supabase-client.js');
            const { data: { user } } = await module.supabase.auth.getUser();
            const widget = document.getElementById('sidebarAuthWidget');
            if (!widget) return;

            if (user) {
                widget.innerHTML = `
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400 text-xs font-bold">
                            ${(user.email || '?')[0].toUpperCase()}
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-xs text-slate-300 font-medium truncate">${user.email}</p>
                            <p class="text-[10px] text-slate-500">Signed in</p>
                        </div>
                    </div>
                    <button onclick="handleSignOut()" class="w-full text-xs text-slate-400 hover:text-red-400 py-1.5 border border-slate-700 rounded-lg hover:border-red-900/40 transition flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-right-from-bracket"></i> Sign Out
                    </button>
                `;
            } else {
                widget.innerHTML = `
                    <a href="${getAuthLink()}" class="w-full text-xs text-purple-400 hover:text-purple-300 py-1.5 flex items-center justify-center gap-1.5 transition">
                        <i class="fa-solid fa-right-to-bracket"></i> Sign In to Save Work
                    </a>
                `;
            }
        } catch (e) {
            const widget = document.getElementById('sidebarAuthWidget');
            if (widget) widget.innerHTML = '';
        }
    }
}

function rootPrefixHelper() {
    const p = window.location.pathname;
    if (p.endsWith('index.html') || p === '/' || !p.includes('/pages/')) return './';
    return '../';
}

function getAuthLink() {
    const p = window.location.pathname;
    if (p.endsWith('index.html') || p === '/' || !p.includes('/pages/')) return './pages/auth.html';
    return './auth.html';
}

window.handleSignOut = async function() {
    try {
        const module = await import(rootPrefixHelper() + 'js/supabase-client.js');
        await module.signOut();
        window.location.href = getAuthLink();
    } catch (e) {
        window.location.href = getAuthLink();
    }
};

customElements.define('studio-sidebar', StudioSidebar);

function toggleMobileSidebar() {
    const sidebar = document.getElementById('mobileSidebar');
    if (sidebar) sidebar.classList.toggle('open');
}
