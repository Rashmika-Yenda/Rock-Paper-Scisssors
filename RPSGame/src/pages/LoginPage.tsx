import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Lock, User } from 'lucide-react';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || !password) {
            setError('Please fill in all fields.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await API.post('/admin/login', { username, password });
            if (response.data.success) {
                localStorage.setItem('adminToken', response.data.token);
                navigate('/admin');
            } else {
                setError('Invalid admin credentials.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed. Check server connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center select-none bg-slate-950 text-white">
            <div className="max-w-sm w-full space-y-6 glass-panel-dark p-8 rounded-[24px]">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-100">Admin Gateway</h2>
                    <p className="text-sm text-slate-400 mt-1">Provide secure credentials to enter dashboard</p>
                </div>

                {error && (
                    <div className="p-3 text-sm text-rose-455 bg-rose-500/10 border border-rose-500/20 rounded-xl text-left text-rose-400">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4 text-left">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Username</label>
                        <div className="relative">
                            <User size={18} className="absolute left-3 top-3.5 text-slate-400" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl focus:border-green-500 focus:outline-none text-slate-100 text-sm"
                                placeholder="Manager ID"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-3 top-3.5 text-slate-400" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl focus:border-green-500 focus:outline-none text-slate-100 text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 text-sm font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl hover:from-green-300 hover:to-emerald-300 transition duration-150 disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                <div className="pt-2">
                    <button
                        onClick={() => navigate('/')}
                        className="text-xs text-slate-400 hover:text-slate-200 transition"
                    >
                        ← Back to Kiosk Game
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
