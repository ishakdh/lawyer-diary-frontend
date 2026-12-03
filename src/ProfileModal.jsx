import { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://server.lawyer.linduxbd.com';

export default function ProfileModal({ onClose, onSaved }) {
    const [profile, setProfile] = useState({ full_name: '', email: '', phone: '', address: '' });
    const [originalEmail, setOriginalEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/auth/profile`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('lawyer_token')}` }
                });
                const data = await res.json();
                if (data.success) {
                    setProfile(data.profile);
                    setOriginalEmail(data.profile.email || '');
                } else {
                    setLoadError(data.message || 'Could not load your profile.');
                }
            } catch (err) {
                console.error(err);
                setLoadError('Could not load your profile. Please check your connection.');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const emailChanged = (profile.email || '').trim().toLowerCase() !== originalEmail.toLowerCase();
    const needsCurrentPassword = emailChanged || newPassword.length > 0;

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const res = await fetch(`${API_BASE}/api/auth/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('lawyer_token')}` },
                body: JSON.stringify({
                    full_name: profile.full_name,
                    email: profile.email,
                    address: profile.address,
                    new_password: newPassword || undefined,
                    current_password: currentPassword || undefined
                })
            });
            const data = await res.json();
            if (data.success) {
                if (onSaved) onSaved(data.full_name || profile.full_name);
                alert('Profile updated successfully!');
                onClose();
            } else {
                setError(data.message || 'Could not save your profile.');
            }
        } catch {
            setError('Server error. Please try again.');
        }
        setSaving(false);
    };

    if (loading) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
                <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
                    <h3 className="font-bold">Edit Profile</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-xl">✕</button>
                </div>

                {loadError ? (
                    <div className="p-6">
                        <p className="text-red-600 text-sm mb-4">{loadError}</p>
                        <button onClick={onClose} className="w-full bg-slate-800 text-white font-bold py-2.5 rounded-xl">Close</button>
                    </div>
                ) : (
                <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
                    {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200">{error}</div>}

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                        <input required type="text" value={profile.full_name || ''} onChange={e => setProfile({ ...profile, full_name: e.target.value })} className="w-full p-2.5 border rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone (used to sign in)</label>
                        <input type="text" value={profile.phone || ''} disabled className="w-full p-2.5 border rounded-lg bg-slate-100 text-sm text-slate-500" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                        <input type="email" autoComplete="email" placeholder="you@example.com" value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })} className="w-full p-2.5 border rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500" />
                        {!originalEmail && (
                            <p className="text-xs text-amber-700 mt-1">Add your email so you can reset your password if you forget it.</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Chamber Address</label>
                        <textarea rows="2" value={profile.address || ''} onChange={e => setProfile({ ...profile, address: e.target.value })} className="w-full p-2.5 border rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500"></textarea>
                    </div>
                    <div className="border-t pt-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">New Password (leave blank to keep current)</label>
                        <input type="password" autoComplete="new-password" minLength={6} placeholder="Min 6 characters" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-2.5 border rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500" />
                    </div>
                    {needsCurrentPassword && (
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Password *</label>
                            <input required type="password" autoComplete="current-password" placeholder="Needed to change email or password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full p-2.5 border rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500" />
                        </div>
                    )}
                    <button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow disabled:opacity-50">
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
                )}
            </div>
        </div>
    );
}
