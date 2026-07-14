import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { LogOut, CheckCircle, Search, RefreshCw, QrCode, TrendingUp, Users } from 'lucide-react';

interface AnalyticsData {
    totalGamesCount: number;
    playerWinsCount: number;
    mascotWinsCount: number;
    winPercentage: number;
    couponsIssuedCount: number;
    couponsRedeemedCount: number;
}

const AdminPage: React.FC = () => {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [couponCode, setCouponCode] = useState('');
    const [redeemStatus, setRedeemStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const navigate = useNavigate();

    const getAuthHeaders = () => {
        const token = localStorage.getItem('adminToken');
        return {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        };
    };

    const fetchAnalytics = async () => {
        try {
            const response = await API.get('/admin/analytics', getAuthHeaders());
            if (response.data.success) {
                setAnalytics(response.data.data);
            }
        } catch (err: any) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem('adminToken');
                navigate('/login');
            }
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const handleRedeem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!couponCode.trim()) return;

        setSearchLoading(true);
        setRedeemStatus(null);

        try {
            const response = await API.post(
                '/admin/redeem',
                { code: couponCode.trim() },
                getAuthHeaders()
            );

            if (response.data.success) {
                setRedeemStatus({
                    type: 'success',
                    message: `Coupon successfully redeemed! Reward: ${response.data.data.rewardDescription}`,
                });
                setCouponCode('');
                fetchAnalytics(); // Refresh dashboard numbers
            }
        } catch (err: any) {
            setRedeemStatus({
                type: 'error',
                message: err.response?.data?.message || 'Error processing coupon redemption.',
            });
        } finally {
            setSearchLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/login');
    };

    if (pageLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
                <div className="flex flex-col items-center space-y-4">
                    <RefreshCw className="animate-spin text-green-400" size={36} />
                    <p className="text-slate-400 font-semibold">Loading Kiosk Terminal Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-6 select-none font-sans">
            {/* Navigation Header */}
            <header className="max-w-6xl mx-auto flex justify-between items-center pb-6 border-b border-slate-900">
                <div>
                    <h1 className="text-2xl font-extrabold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                        NUTRI CAFE TERMINAL
                    </h1>
                    <p className="text-xs text-slate-500">Live Kiosk Operations & Redemption Hub</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-850 hover:text-rose-400 transition"
                >
                    <LogOut size={16} />
                    LOG OUT
                </button>
            </header>

            <main className="max-w-6xl mx-auto py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left 2 columns: Analytics */}
                <section className="md:col-span-2 space-y-6">
                    <h2 className="text-lg font-bold text-slate-350 flex items-center gap-2">
                        <TrendingUp size={18} className="text-green-400" />
                        Performance & KPI Analytics
                    </h2>

                    <div className="grid grid-cols-2 shadow-sm gap-4">
                        {/* Stat Item 1 */}
                        <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl">
                            <div className="flex justify-between items-start">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Total Matches Played</p>
                                <span className="p-1.5 bg-slate-800 rounded-lg text-slate-400"><Users size={16} /></span>
                            </div>
                            <p className="text-3xl font-extrabold mt-3 text-slate-100">{analytics?.totalGamesCount || 0}</p>
                        </div>

                        {/* Stat Item 2 */}
                        <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl">
                            <div className="flex justify-between items-start">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">User win rate</p>
                                <span className="p-1.5 bg-slate-800 rounded-lg text-slate-400">%</span>
                            </div>
                            <p className="text-3xl font-extrabold mt-3 text-green-400">
                                {analytics?.winPercentage !== undefined ? `${analytics.winPercentage.toFixed(1)}%` : '0%'}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-1">
                                Player Wins: {analytics?.playerWinsCount || 0} / Mascot: {analytics?.mascotWinsCount || 0}
                            </p>
                        </div>

                        {/* Stat Item 3 */}
                        <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl">
                            <div className="flex justify-between items-start">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Issued coupons</p>
                                <span className="p-1.5 bg-slate-800 rounded-lg text-slate-400"><QrCode size={16} /></span>
                            </div>
                            <p className="text-3xl font-extrabold mt-3 text-emerald-450 text-emerald-400">{analytics?.couponsIssuedCount || 0}</p>
                        </div>

                        {/* Stat Item 4 */}
                        <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl">
                            <div className="flex justify-between items-start">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Claimed Redemptions</p>
                                <span className="p-1.5 bg-slate-800 rounded-lg text-slate-400"><CheckCircle size={16} /></span>
                            </div>
                            <p className="text-3xl font-extrabold mt-3 text-amber-500">{analytics?.couponsRedeemedCount || 0}</p>
                            {analytics?.couponsIssuedCount ? (
                                <p className="text-[10px] text-slate-500 mt-1">
                                    Redemption Rate: {((analytics.couponsRedeemedCount / analytics.couponsIssuedCount) * 100).toFixed(1)}%
                                </p>
                            ) : null}
                        </div>
                    </div>
                </section>

                {/* Right column: Cashier Redemption box */}
                <section className="bg-slate-900/30 border border-slate-900 p-6 rounded-[24px] h-fit">
                    <div className="space-y-1 mb-6">
                        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                            <QrCode size={18} className="text-green-400" />
                            Store validation
                        </h2>
                        <p className="text-xs text-slate-500">Scan or enter coupon code below to redeem player prizes</p>
                    </div>

                    {redeemStatus && (
                        <div
                            className={`p-3 text-xs rounded-xl mb-4 text-left border ${redeemStatus.type === 'success'
                                    ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                    : 'bg-rose-500/10 border-rose-500/20 text-rose-455'
                                }`}
                        >
                            {redeemStatus.message}
                        </div>
                    )}

                    <form onSubmit={handleRedeem} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Coupon code</label>
                            <div className="relative">
                                <Search size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                                <input
                                    type="text"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                    placeholder="NUTRI-XXXX-XXXX"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-green-500 focus:outline-none text-slate-100 text-sm font-mono tracking-wider"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={searchLoading || !couponCode.trim()}
                            className="w-full py-3.5 text-sm font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl hover:from-green-300 hover:to-emerald-300 transition duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {searchLoading ? (
                                <>
                                    <RefreshCw size={16} className="animate-spin" /> Working...
                                </>
                            ) : (
                                'VALIDATE & CLAIM'
                            )}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
};

export default AdminPage;
