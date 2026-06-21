import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { LogoSvg } from '../components/Navbar';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, user, error, loading, setError } = useAuth();
  const navigate = useNavigate();

  // Clear errors when mounting
  useEffect(() => {
    setError(null);
  }, [setError]);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-6 px-4">
      <div className="w-full max-w-md space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <LogoSvg className="w-12 h-12 mx-auto mb-3" />
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Welcome back to CarbonWise
          </h2>
          <p className="text-xs text-slate-450 dark:text-slate-400 font-light mt-1">
            Sign in to continue tracking your sustainability progress
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Error Alert */}
            {error && (
              <div className="flex items-start space-x-2.5 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-slate-655 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input pl-10"
                  placeholder="eco@carbonwise.ai"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-655 dark:text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input pl-10"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-forest hover:bg-forest-dark text-white rounded-xl font-medium shadow-sm transition-all smooth-hover disabled:opacity-50"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Seed hint box */}
          <div className="mt-5 p-3 bg-mint/50 dark:bg-forest/10 rounded-xl text-left border border-forest/10">
            <div className="text-[10px] font-bold text-forest dark:text-sage uppercase tracking-wider">Demo Credentials</div>
            <div className="text-xs text-slate-500 dark:text-slate-450 mt-0.5">
              Email: <code className="font-semibold select-all text-slate-700 dark:text-slate-300">eco@carbonwise.ai</code><br/>
              Password: <code className="font-semibold select-all text-slate-700 dark:text-slate-300">password123</code>
            </div>
          </div>

        </div>

        {/* Redirect */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-450">
          New to CarbonWise?{' '}
          <Link to="/register" className="font-medium text-forest hover:text-forest-dark dark:text-sage dark:hover:text-white transition-colors">
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
