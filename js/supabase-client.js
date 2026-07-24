import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

export async function getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

export async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    return { data, error };
}

export async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
}

export async function signOut() {
    await supabase.auth.signOut();
}

export async function saveGeneration(imageUrl, prompt, negativePrompt, preset, width, height, seed) {
    const { data, error } = await supabase
        .from('generations')
        .insert({
            image_url: imageUrl,
            prompt: prompt,
            negative_prompt: negativePrompt || null,
            preset: preset,
            width: width,
            height: height,
            seed: seed
        })
        .select()
        .single();
    return { data, error };
}

export async function getGenerations(filter = 'all', limit = 100) {
    let query = supabase.from('generations').select('*').order('created_at', { ascending: false }).limit(limit);
    if (filter === 'favorites') {
        query = query.eq('is_favorite', true);
    } else if (filter !== 'all') {
        query = query.eq('preset', filter);
    }
    const { data, error } = await query;
    return { data, error };
}

export async function getRecentGenerations(limit = 6) {
    const { data, error } = await supabase
        .from('generations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
    return { data, error };
}

export async function getGenerationStats() {
    const { data, error } = await supabase
        .from('generations')
        .select('preset, is_favorite');
    return { data, error };
}

export async function toggleFavorite(id, currentFav) {
    const { data, error } = await supabase
        .from('generations')
        .update({ is_favorite: !currentFav })
        .eq('id', id)
        .select()
        .single();
    return { data, error };
}

export async function deleteGeneration(id) {
    const { error } = await supabase
        .from('generations')
        .delete()
        .eq('id', id);
    return { error };
}

// --- Sharing ---

export async function createShareLink(id) {
    const shareId = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const { data, error } = await supabase
        .from('generations')
        .update({ share_id: shareId, shared_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
    return { data, error };
}

export async function revokeShareLink(id) {
    const { data, error } = await supabase
        .from('generations')
        .update({ share_id: null, shared_at: null })
        .eq('id', id)
        .select()
        .single();
    return { data, error };
}

export async function getSharedGeneration(shareId) {
    const { data, error } = await supabase
        .from('generations')
        .select('*')
        .eq('share_id', shareId)
        .maybeSingle();
    return { data, error };
}

// --- Collections ---

export async function getCollections() {
    const { data, error } = await supabase
        .from('collections')
        .select('*')
        .order('created_at', { ascending: false });
    return { data, error };
}

export async function createCollection(name, description) {
    const { data, error } = await supabase
        .from('collections')
        .insert({ name, description })
        .select()
        .single();
    return { data, error };
}

export async function deleteCollection(id) {
    const { error } = await supabase
        .from('collections')
        .delete()
        .eq('id', id);
    return { error };
}

export async function addToCollection(collectionId, generationId) {
    const { data, error } = await supabase
        .from('collection_items')
        .insert({ collection_id: collectionId, generation_id: generationId })
        .select()
        .single();
    return { data, error };
}

export async function removeFromCollection(collectionId, generationId) {
    const { error } = await supabase
        .from('collection_items')
        .delete()
        .eq('collection_id', collectionId)
        .eq('generation_id', generationId);
    return { error };
}

export async function getCollectionItems(collectionId) {
    const { data, error } = await supabase
        .from('collection_items')
        .select('generation_id, added_at, generations(*)')
        .eq('collection_id', collectionId)
        .order('added_at', { ascending: false });
    return { data, error };
}

export async function getCollectionIdsForGeneration(generationId) {
    const { data, error } = await supabase
        .from('collection_items')
        .select('collection_id')
        .eq('generation_id', generationId);
    return { data, error };
}

// --- Prompt Templates ---

export async function getPromptTemplates() {
    const { data, error } = await supabase
        .from('prompt_templates')
        .select('*')
        .order('created_at', { ascending: false });
    return { data, error };
}

export async function savePromptTemplate(name, promptText, negativePrompt, preset, tagsJson) {
    const { data, error } = await supabase
        .from('prompt_templates')
        .insert({
            name,
            prompt_text: promptText,
            negative_prompt: negativePrompt || null,
            preset: preset || null,
            tags_json: tagsJson || null
        })
        .select()
        .single();
    return { data, error };
}

export async function deletePromptTemplate(id) {
    const { error } = await supabase
        .from('prompt_templates')
        .delete()
        .eq('id', id);
    return { error };
}

export async function toggleTemplatePublic(id, currentVal) {
    const { data, error } = await supabase
        .from('prompt_templates')
        .update({ is_public: !currentVal })
        .eq('id', id)
        .select()
        .single();
    return { data, error };
}

export async function getPublicTemplates(limit = 100) {
    const { data, error } = await supabase
        .from('prompt_templates')
        .select('id, name, prompt_text, negative_prompt, preset, tags_json, created_at, user_id')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(limit);
    return { data, error };
}
