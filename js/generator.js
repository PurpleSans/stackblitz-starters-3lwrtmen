let chosenPreset = 'anime';
window.chosenPreset = chosenPreset;
window.toggleAdvancedControls = toggleAdvancedControls;
window.saveResultToCloud = saveResultToCloud;
let lockedSeed = null;
let lastPrompt = '';
let lastNegative = '';
let lastWidth = 512;
let lastHeight = 512;

const styleTags = {
    anime: "masterpiece anime artwork, highly detailed illustration, vibrant colors",
    realism: "photorealistic 8k resolution, raw photo, lifelike details, cinematic dramatic lighting",
    cyberpunk: "neon illuminated cyberpunk dystopia aesthetic, concept art, deep contrast details",
    none: ""
};

function selectPreset(presetName) {
    chosenPreset = presetName;
    window.chosenPreset = presetName;
    document.querySelectorAll('.preset-card').forEach(card => {
        card.classList.remove('active');
    });
    const targetElement = document.getElementById(`preset-${presetName}`);
    if (targetElement) targetElement.classList.add('active');
}

function toggleSeedLock() {
    const btn = document.getElementById('seedLockBtn');
    if (!btn) return;
    if (lockedSeed === null) {
        lockedSeed = Math.floor(Math.random() * 9999999);
        btn.innerHTML = '<i class="fa-solid fa-lock"></i> Seed: ' + lockedSeed;
        btn.classList.add('text-amber-400');
        showToast('Seed locked at ' + lockedSeed);
    } else {
        lockedSeed = null;
        btn.innerHTML = '<i class="fa-solid fa-lock-open"></i> Lock Seed';
        btn.classList.remove('text-amber-400');
        showToast('Seed unlocked');
    }
}

function randomPrompt() {
    const subjects = ['1girl, beautiful woman', '1boy, handsome man', '2girls together', 'couple embracing', 'fantasy elf maiden', 'cyberpunk android girl', 'beach beauty', 'mysterious stranger'];
    const outfits = ['elegant dress', 'casual streetwear', 'lingerie', 'swimwear', 'business attire', 'fantasy armor', 'kimono', 'evening gown'];
    const settings = ['on a beach at sunset', 'in a neon-lit city', 'in a cozy bedroom', 'in an enchanted forest', 'on a rooftop at night', 'in a studio'];
    const moods = ['soft warm lighting', 'dramatic shadows', 'golden hour glow', 'moody atmosphere', 'bright and airy'];
    const styles = ['anime style', 'photorealistic', 'digital painting', 'cinematic'];

    const rand = arr => arr[Math.floor(Math.random() * arr.length)];
    const prompt = `${rand(subjects)}, wearing ${rand(outfits)}, ${rand(settings)}, ${rand(moods)}, ${rand(styles)}, highly detailed, masterpiece`;

    const input = document.getElementById('promptInput');
    if (input) {
        input.value = prompt;
        input.dispatchEvent(new Event('input'));
    }
}

async function enhancePrompt() {
    const input = document.getElementById('promptInput');
    if (!input || !input.value.trim()) {
        showToast('Enter a prompt first');
        return;
    }
    const btn = document.getElementById('enhanceBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enhancing...'; }

    try {
        const enhanceInstruction = `Enhance this image generation prompt by adding descriptive details about lighting, composition, mood, and quality. Keep it concise. Original: "${input.value.trim()}". Enhanced:`;
        const encoded = encodeURIComponent(enhanceInstruction);
        const res = await fetch(`https://text.pollinations.ai/${encoded}`);
        const text = await res.text();
        if (text && text.trim()) {
            input.value = text.trim();
            input.dispatchEvent(new Event('input'));
            showToast('Prompt enhanced!');
        }
    } catch (e) {
        showToast('Enhancement failed');
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-wand-sparkles"></i> Enhance'; }
    }
}

async function executeBatchGeneration(composedPrompt) {
    const rawPrompt = composedPrompt || document.getElementById('promptInput').getAttribute('data-composed') || document.getElementById('promptInput').value.trim();
    if (!rawPrompt) {
        showToast('Please enter a prompt');
        return;
    }

    const negativeInput = document.getElementById('negativePrompt');
    const negative = negativeInput ? negativeInput.value.trim() : '';

    const dimSelector = document.getElementById('dimensionSelector');
    const [w, h] = dimSelector ? dimSelector.value.split('x') : ['512', '512'];
    lastPrompt = rawPrompt;
    lastNegative = negative;
    lastWidth = parseInt(w);
    lastHeight = parseInt(h);

    const batchSelector = document.getElementById('batchSelector');
    const batchCount = batchSelector ? parseInt(batchSelector.value) : 1;

    let finalCompiledPrompt = rawPrompt;
    if (styleTags[chosenPreset]) finalCompiledPrompt += `, ${styleTags[chosenPreset]}`;

    const encodedPrompt = encodeURIComponent(finalCompiledPrompt);
    const encodedNegative = negative ? `&negative=${encodeURIComponent(negative)}` : '';
    const cfgSlider = document.getElementById('cfgSlider');
    const stepsSlider = document.getElementById('stepsSlider');
    const cfg = cfgSlider ? cfgSlider.value : '3.5';
    const steps = stepsSlider ? stepsSlider.value : '28';

    const placeholder = document.getElementById('placeholderScreen');
    const loader = document.getElementById('loadingOverlay');
    const loadersContainer = document.getElementById('batchLoaders');
    const loadingText = document.getElementById('loadingText');
    const resultsContainer = document.getElementById('batchResults');
    const batchGrid = document.getElementById('batchGrid');
    const controls = document.getElementById('actionControls');
    const rerollBtn = document.getElementById('rerollBtn');

    if (placeholder) placeholder.classList.add('hidden');
    if (loader) loader.classList.remove('hidden');
    if (resultsContainer) resultsContainer.classList.add('hidden');
    if (controls) controls.classList.add('hidden');
    if (rerollBtn) rerollBtn.classList.add('hidden');

    if (loadersContainer) {
        loadersContainer.innerHTML = '';
        for (let i = 0; i < batchCount; i++) {
            const card = document.createElement('div');
            card.className = 'w-[200px] h-[200px] panel-bg rounded-xl flex flex-col items-center justify-center gap-2';
            card.innerHTML = '<div class="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div><p class="text-[10px] text-slate-500">Image ' + (i + 1) + '</p>';
            loadersContainer.appendChild(card);
        }
    }
    if (loadingText) loadingText.textContent = batchCount > 1 ? 'Generating ' + batchCount + ' images...' : 'Generating image...';

    const seeds = [];
    for (let i = 0; i < batchCount; i++) {
        seeds.push(lockedSeed !== null ? lockedSeed + i : Math.floor(Math.random() * 9999999));
    }

    const promises = seeds.map((seed, i) => {
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=flux&guidance_scale=${cfg}&num_inference_steps=${steps}${encodedNegative}`;
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve({ imageUrl, seed, index: i, success: true });
            img.onerror = () => resolve({ imageUrl, seed, index: i, success: false });
            img.src = imageUrl;
        });
    });

    const results = await Promise.all(promises);
    batchResults = results.map(r => ({
        imageUrl: r.imageUrl,
        seed: r.seed,
        prompt: rawPrompt,
        negative: negative,
        preset: chosenPreset,
        width: parseInt(w),
        height: parseInt(h),
        success: r.success
    }));

    if (loader) loader.classList.add('hidden');
    if (resultsContainer) resultsContainer.classList.remove('hidden');
    if (batchGrid) {
        batchGrid.innerHTML = batchResults.map((result, i) => {
            if (!result.success) {
                return '<div class="panel-bg rounded-xl overflow-hidden"><div class="w-full aspect-square flex flex-col items-center justify-center text-red-400"><i class="fa-solid fa-triangle-exclamation text-2xl"></i><p class="text-xs mt-2">Failed</p></div></div>';
            }
            return '<div class="gallery-card panel-bg rounded-xl overflow-hidden cursor-pointer relative group" onclick="window.open(\'' + result.imageUrl + '\', \'_blank\')">' +
                '<img src="' + result.imageUrl + '" class="w-full aspect-square object-cover" onerror="this.style.display=\'none\'">' +
                '<div class="absolute inset-0 bg-gradient-to-t from-slate-900/95 to-transparent opacity-0 group-hover:opacity-100 transition flex flex-col items-end justify-end p-2 gap-1">' +
                '<span class="text-[10px] text-slate-400">Seed: ' + result.seed + '</span>' +
                '<button onclick="event.stopPropagation(); saveResultToCloud(' + i + ')" class="px-2 py-1 bg-purple-600/80 hover:bg-purple-500 text-white text-[10px] font-semibold rounded flex items-center gap-1 transition"><i class="fa-solid fa-cloud-arrow-up"></i> Save</button>' +
                '</div></div>';
        }).join('');
    }
    if (controls) controls.classList.remove('hidden');
    if (rerollBtn) rerollBtn.classList.remove('hidden');
}

function rerollGeneration() {
    const composedPrompt = document.getElementById('promptInput').getAttribute('data-composed') || document.getElementById('promptInput').value.trim();
    if (lockedSeed === null) {
        executeBatchGeneration(composedPrompt);
    } else {
        lockedSeed = null;
        const btn = document.getElementById('seedLockBtn');
        if (btn) {
            btn.innerHTML = '<i class="fa-solid fa-lock-open"></i> Lock';
            btn.classList.remove('text-amber-400');
        }
        executeBatchGeneration(composedPrompt);
    }
}

function showToast(message) {
    let toast = document.getElementById('toastContainer');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toastContainer';
        toast.className = 'fixed top-6 right-6 z-[100] space-y-2';
        document.body.appendChild(toast);
    }
    const el = document.createElement('div');
    el.className = 'toast bg-slate-800 border border-slate-600 text-slate-100 text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg';
    el.innerText = message;
    toast.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(100%)'; setTimeout(() => el.remove(), 300); }, 2500);
}

function downloadCurrentImage() {
    const canvas = document.getElementById('outputImage');
    if (!canvas || !canvas.src) return;
    const a = document.createElement('a');
    a.href = canvas.src;
    a.download = 'zen-studio-' + Date.now() + '.jpg';
    a.target = '_blank';
    a.click();
}

function toggleAdvancedControls() {
    const panel = document.getElementById('advancedControls');
    const chevron = document.getElementById('advancedChevron');
    if (!panel || !chevron) return;
    panel.classList.toggle('hidden');
    chevron.classList.toggle('fa-chevron-down');
    chevron.classList.toggle('fa-chevron-up');
}

async function saveResultToCloud(index) {
    const result = batchResults[index];
    if (!result) return;
    if (window.saveGeneration) {
        const preset = window.chosenPreset || 'none';
        const dims = (document.getElementById('dimensionSelector') || {}).value || '512x512';
        const [w, h] = dims.split('x').map(Number);
        const { error } = await window.saveGeneration(result.imageUrl, result.prompt, '', preset, w, h, result.seed);
        if (error) { showToast('Could not save to cloud'); return; }
        showToast('Saved to cloud gallery');
    }
}
