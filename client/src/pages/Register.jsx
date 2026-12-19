import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FlashEraLogo from '../components/common/FlashEraLogo';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) return;
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms of Service to continue.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors[0].message);
      } else {
        setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0E17] text-[#F7F8FA] px-4 py-12 relative overflow-hidden font-['Inter',sans-serif]">
      {/* ── Ambient Radial Lighting ─────────────────────────────────────── */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[400px] rounded-full opacity-30 blur-[120px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #FF3E00 0%, rgba(255, 62, 0, 0.2) 50%, transparent 70%)' }}
      />
      <div 
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* ── Register Card ───────────────────────────────────────────────── */}
      <div className="w-full max-w-[440px] bg-[#141921] border border-[#2C313C] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-8 relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-7 flex flex-col items-center">
          <Link to="/" className="inline-block transition-transform hover:scale-105 mb-4" title="Return to home">
            <div className="relative">
              <div className="absolute inset-x-4 inset-y-1 rounded-full bg-[#FF3E00]/20 blur-xl pointer-events-none" />
              <FlashEraLogo variant="wordmark" size={46} className="relative z-10" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1.5">
            Create Your Account
          </h1>
          <p className="text-xs text-[#A4A3AC]">
            Start planning and collaborating at lightning speed
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl mb-5 text-xs">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#A4A3AC] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#73737B]" />
              <input 
                type="text" 
                required
                autoComplete="name"
                placeholder="Alex Mercer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#2C313C] text-sm text-[#F7F8FA] placeholder-[#73737B] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#FF3E00] focus:ring-1 focus:ring-[#FF3E00] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A4A3AC] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#73737B]" />
              <input 
                type="email" 
                required
                autoComplete="email"
                placeholder="alex@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#2C313C] text-sm text-[#F7F8FA] placeholder-[#73737B] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#FF3E00] focus:ring-1 focus:ring-[#FF3E00] transition-all"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-[#A4A3AC] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#73737B]" />
              <input 
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#2C313C] text-sm text-[#F7F8FA] placeholder-[#73737B] rounded-xl pl-10 pr-10 py-2.5 outline-none focus:border-[#FF3E00] focus:ring-1 focus:ring-[#FF3E00] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#73737B] hover:text-[#A4A3AC] p-1 border-none bg-transparent cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A4A3AC] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#73737B]" />
              <input 
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#2C313C] text-sm text-[#F7F8FA] placeholder-[#73737B] rounded-xl pl-10 pr-10 py-2.5 outline-none focus:border-[#FF3E00] focus:ring-1 focus:ring-[#FF3E00] transition-all"
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#A4A3AC] leading-relaxed">
              <input 
                type="checkbox" 
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="accent-[#FF3E00] rounded w-3.5 h-3.5 mt-0.5"
              />
              <span>
                I agree to FlashEra's{' '}
                <a href="#" onClick={(e) => e.preventDefault()} className="text-[#FF3E00] hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" onClick={(e) => e.preventDefault()} className="text-[#FF3E00] hover:underline">
                  Privacy Policy
                </a>.
              </span>
            </label>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full mt-3 flex items-center justify-center gap-2 bg-[#FF3E00] hover:bg-[#FF3500] text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(255,62,0,0.35)] disabled:opacity-50 cursor-pointer border-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Free Account</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#73737B]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#FF3E00] hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
