import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';

const LoginPage = () => {
    const { login, signup, updateFirstLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { toast } = useToast();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignup, setIsSignup] = useState(false);
    const [role, setRole] = useState(location.state?.role || 'student');
    const [showSaraswatiModal, setShowSaraswatiModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email.includes('@')) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        try {
            if (isSignup) {
                await signup(email, password, role, {});
                const user = await login(email, password);
                if (user.role === 'student' && user.firstLogin) {
                    setShowSaraswatiModal(true);
                } else {
                    navigateToDashboard(user.role);
                }
            } else {
                const user = await login(email, password);
                if (user.role !== role) {
                    setError(`This account is registered as ${user.role}, not ${role}`);
                    return;
                }
                if (user.role === 'student' && user.firstLogin) {
                    setShowSaraswatiModal(true);
                } else {
                    navigateToDashboard(user.role);
                }
            }
        } catch (err) {
            setError(err.message || 'Authentication failed. Please check your credentials.');
            toast({
                title: 'Authentication Failed',
                description: err.message || 'Please check your credentials',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    const navigateToDashboard = (userRole) => {
        switch (userRole) {
            case 'student':
                navigate('/student-dashboard');
                break;
            case 'teacher':
                navigate('/teacher-dashboard');
                break;
            case 'parent':
                navigate('/parent-dashboard');
                break;
            default:
                navigate('/');
        }
    };

    const handleSaraswatiModalClose = async () => {
        await updateFirstLogin();
        setShowSaraswatiModal(false);
        navigateToDashboard('student');
    };

    return (
        <>
            <Helmet>
                <title>{`${isSignup ? 'Sign Up' : 'Login'} - ${role.charAt(0).toUpperCase() + role.slice(1)} | EduPlatform`}</title>
                <meta name="description" content={`${isSignup ? 'Create an account' : 'Login'} to access your ${role} dashboard on EduPlatform`} />
            </Helmet>

            <div className="min-h-screen bg-gradient-to-br from-green-400 via-teal-400 to-blue-500 flex items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md"
                >
                    <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">
                        {isSignup ? 'Sign Up' : 'Login'} as {role.charAt(0).toUpperCase() + role.slice(1)}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="text-gray-900"
                                placeholder="your.email@example.com"
                            />
                        </div>
                        <div>
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="text-gray-900"
                                placeholder="Enter your password"
                                minLength={8}
                            />
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Processing...' : (isSignup ? 'Sign Up' : 'Login')}
                        </Button>
                    </form>

                    <p className="text-center mt-4 text-sm text-gray-600">
                        {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                        <button
                            onClick={() => {
                                setIsSignup(!isSignup);
                                setError('');
                            }}
                            className="text-blue-600 hover:underline font-semibold"
                        >
                            {isSignup ? 'Login' : 'Sign Up'}
                        </button>
                    </p>

                    <div className="mt-6 pt-6 border-t">
                        <p className="text-center text-sm text-gray-600 mb-3">Login as different role:</p>
                        <div className="flex gap-2 justify-center">
                            {['student', 'teacher', 'parent'].map(r => (
                                <Button
                                    key={r}
                                    variant={role === r ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setRole(r)}
                                >
                                    {r.charAt(0).toUpperCase() + r.slice(1)}
                                </Button>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <Dialog open={showSaraswatiModal} onOpenChange={setShowSaraswatiModal}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-2xl text-center">Welcome to Your Learning Journey</DialogTitle>
                        </DialogHeader>
                        <div className="text-center">
                            <img
                                src="https://horizons-cdn.hostinger.com/9417d138-8cd0-406f-90bf-5b2b2eb949e3/94c25af01d31d8850176c3e12976d505.png"
                                alt="Goddess Saraswati - Deity of Knowledge and Wisdom"
                                className="mx-auto mb-4 rounded-lg max-w-full h-auto"
                            />
                            <audio autoPlay loop>
                                <source src="/saraswati-vandana.mp3" type="audio/mpeg" />
                            </audio>
                            <p className="text-gray-600 mb-4 text-lg">
                                May Goddess Saraswati bless your educational journey with wisdom, knowledge, and success.
                            </p>
                            <p className="text-sm text-gray-500 mb-6">
                                "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता"
                            </p>
                            <Button onClick={handleSaraswatiModalClose} size="lg">
                                Continue to Dashboard
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
};

export default LoginPage;