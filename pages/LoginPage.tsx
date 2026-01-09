import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ArrowRight, Sparkles } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { login, sendPasswordReset, error, clearError, isLoading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Clear errors when switching modes
  useEffect(() => {
    clearError();
    setLocalError(null);
    setResetSent(false);
  }, [isResetMode, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Basic validation
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }

    if (isResetMode) {
      const result = await sendPasswordReset(email);
      if (result.success) {
        setResetSent(true);
      } else {
        setLocalError(result.error || 'Failed to send reset email.');
      }
      return;
    }

    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    await login(email, password);
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(93,200,239,0.5) 1px, transparent 1px), 
                              linear-gradient(90deg, rgba(93,200,239,0.5) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Floating Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Radial Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-background/50 to-background" />
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-accent-dark to-accent rounded-3xl rotate-6 shadow-2xl shadow-accent/30 flex items-center justify-center">
                <Sparkles size={36} className="text-white -rotate-6" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-4 border-background shadow-lg" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
            SARVAM <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-dark to-accent">OPS</span>
          </h1>
          <p className="text-muted text-sm font-medium tracking-wide">
            {isResetMode ? 'Reset your password' : 'Sign in to your account'}
          </p>
        </div>

        {/* Card Container */}
        <div className="glass-panel border border-white/10 rounded-3xl p-8 md:p-10 shadow-[0_20px_80px_rgba(0,0,0,0.4)] relative overflow-hidden">
          {/* Top Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />

          {/* Success Message for Password Reset */}
          {resetSent && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail size={16} className="text-green-400" />
                </div>
                <div>
                  <p className="text-green-400 font-bold text-sm">Check your email</p>
                  <p className="text-green-400/70 text-xs mt-1">
                    We've sent password reset instructions to {email}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {displayError && !resetSent && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm font-medium">{displayError}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label className="text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-2 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={18} className="text-muted group-focus-within:text-accent transition-colors" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full bg-black/40 border-2 border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-muted/50 outline-none font-medium transition-all duration-300 focus:border-accent focus:shadow-[0_0_20px_rgba(93,200,239,0.15)]"
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Input - Hidden in Reset Mode */}
            {!isResetMode && (
              <div>
                <label className="text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-2 ml-1">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={18} className="text-muted group-focus-within:text-accent transition-colors" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-black/40 border-2 border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white placeholder-muted/50 outline-none font-medium transition-all duration-300 focus:border-accent focus:shadow-[0_0_20px_rgba(93,200,239,0.15)]"
                    autoComplete="current-password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted hover:text-white transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-accent-dark to-accent text-white font-black text-sm uppercase tracking-widest py-4 rounded-2xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(93,200,239,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group mt-8"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {isResetMode ? 'Sending...' : 'Signing in...'}
                </>
              ) : (
                <>
                  {isResetMode ? 'Send Reset Link' : 'Sign In'}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 text-center">
            {!isResetMode ? (
              <button
                type="button"
                onClick={() => setIsResetMode(true)}
                className="text-accent hover:text-white text-sm font-medium transition-colors"
              >
                Forgot your password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsResetMode(false)}
                className="text-accent hover:text-white text-sm font-medium transition-colors"
              >
                ← Back to sign in
              </button>
            )}
          </div>
        </div>

        {/* Dev Mode Hint */}
        <div className="mt-8 p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
          <p className="text-amber-400/80 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
            <AlertCircle size={12} />
            Development Mode - Test Accounts
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-amber-400/60">
            <div>
              <span className="text-amber-400/80">Admin:</span> alice@sarvam.ops
            </div>
            <div>
              <span className="text-amber-400/80">Pass:</span> admin123
            </div>
            <div>
              <span className="text-amber-400/80">Cleaner:</span> charlie@sarvam.ops
            </div>
            <div>
              <span className="text-amber-400/80">Pass:</span> cleaner123
            </div>
            <div>
              <span className="text-amber-400/80">Inspector:</span> ian@sarvam.ops
            </div>
            <div>
              <span className="text-amber-400/80">Pass:</span> inspector123
            </div>
            <div>
              <span className="text-amber-400/80">Client:</span> sam@example.com
            </div>
            <div>
              <span className="text-amber-400/80">Pass:</span> client123
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-muted/50 text-xs mt-8">
          © 2024 Sarvam Operations. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

