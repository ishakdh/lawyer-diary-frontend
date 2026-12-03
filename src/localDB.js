import Dexie from 'dexie';

// 1. Create the mini-database inside the phone
export const db = new Dexie('LawyerDiaryDB');

// 2. Create the tables (one for cases, one for the waiting room/queue)
db.version(1).stores({
    cases: 'id, case_number, section, court_name, client_name, client_phone, next_hearing_date, is_closed, is_transferred',
    syncQueue: '++id, action_type, endpoint, method, payload, created_at'
});

// 3. Helper function to put offline actions into the waiting room.
//    tempId is set for a case created offline ("offline-123") so later actions
//    on that case can be pointed at its real server id once it syncs.
export const queueOfflineAction = async (action_type, endpoint, method, payload, tempId = null) => {
    await db.syncQueue.add({
        action_type,
        endpoint,
        method,
        payload,
        tempId,
        created_at: new Date().toISOString()
    });
};

// 4. Remove everything stored on this device for the signed-in account.
//    Called on logout and when entering/leaving admin mirror mode, so the next
//    person never sees (or re-sends) the previous account's cases.
export const clearLocalData = async () => {
    try {
        await db.cases.clear();
        await db.syncQueue.clear();
    } catch (err) {
        console.warn('Could not clear offline data:', err);
    }
    try {
        localStorage.removeItem('lawyer_name');
    } catch {
        // storage blocked; nothing else to clear
    }
};

// 5. Remember whose data is on this device. If a different account signs in
//    (e.g. the last one's session simply expired), wipe the old data first.
//    The same account signing in again keeps its unsynced offline work.
export const claimLocalDataFor = async (ownerId) => {
    const key = 'local_data_owner';
    let previous = null;
    try { previous = localStorage.getItem(key); } catch { /* ignore */ }
    if (previous && String(previous) !== String(ownerId)) {
        await clearLocalData();
    }
    try { localStorage.setItem(key, String(ownerId)); } catch { /* ignore */ }
};
