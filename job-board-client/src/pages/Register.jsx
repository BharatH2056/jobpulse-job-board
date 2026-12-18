import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { InterestSkillsSelector } from '../components/ui/InterestSkillsSelector';
import { User, Mail, Lock, Building, GraduationCap, ArrowRight, Phone, Calendar } from 'lucide-react';

export const Register = () => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('seeker'); // 'seeker' | 'employer'
  const [interestedIn, setInterestedIn] = useState('');
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registeredEmployerNotice, setRegisteredEmployerNotice] = useState(false);

  const { register, setAuthSession } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const handleGoogleSuccess = (data) => {
    setAuthSession({ token: data.token, user: data.user });
    if (data.user?.role === 'seeker' && (!data.user.interestedIn || !data.user.dob || !data.user.phone)) {
      navigate('/login', { replace: true });
      return;
    }
    success('Account created successfully!');
    navigate(data.user?.role === 'employer' ? '/employer/dashboard' : '/jobs', { replace: true });
  };

  const handleGoogleError = (err) => {
    setErrorMsg(err.response?.data?.message || 'Google registration failed. Please try again.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (role === 'seeker' && (!dob || !phone.trim() || !interestedIn)) {
      setErrorMsg('Please fill in your date of birth, phone number, and area of interest.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === 'seeker'
          ? {
              dob,
              phone: phone.trim(),
              interestedIn,
              skills,
            }
          : {}),
      };

      const data = await register(payload);
      success('Account created successfully!');

      if (role === 'employer' && data.user?.emailVerified === false) {
        setRegisteredEmployerNotice(true);
      } else {
        navigate(role === 'employer' ? '/employer/dashboard' : '/jobs');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  if (registeredEmployerNotice) {
    return (
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - var(--navbar-h) - 60px)',
          padding: '40px 16px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-8)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent-muted)',
              color: 'var(--accent-hover)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-4)',
            }}
          >
            <Mail size={28} />
          </div>
          <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>
            Verify Your Email
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
            We've sent a verification link to <strong>{email}</strong>. In this development setup, the verification link was logged to the server terminal. Click the link to activate your employer job-posting privileges.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/employer/dashboard" style={{ textDecoration: 'none' }}>
              <Button variant="primary" style={{ width: '100%' }}>
                Continue to Dashboard
              </Button>
            </Link>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="ghost" style={{ width: '100%' }}>
                Go to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="container"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - var(--navbar-h) - 60px)',
        padding: '40px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: role === 'seeker' ? '520px' : '460px',
          backgroundColor: 'var(--bg-surface)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-8)',
          boxShadow: 'var(--shadow-lg), var(--glass-highlight)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-1)' }}>
            Create Your Account
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Join JobPulse to discover or post cutting-edge tech roles
          </p>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: '10px 14px',
              backgroundColor: 'var(--red-bg)',
              border: '1px solid rgba(248, 113, 113, 0.3)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--red)',
              fontSize: 'var(--text-xs)',
              marginBottom: 'var(--space-4)',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Role Selector Tabs */}
          <div>
            <label style={{ marginBottom: '8px' }}>I want to...</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setRole('seeker')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '12px',
                  backgroundColor: role === 'seeker' ? 'var(--accent-muted)' : 'var(--bg-elevated)',
                  border: `1px solid ${role === 'seeker' ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  color: role === 'seeker' ? 'var(--accent-hover)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <GraduationCap size={20} />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Find a Job</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('employer')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '12px',
                  backgroundColor: role === 'employer' ? 'var(--accent-muted)' : 'var(--bg-elevated)',
                  border: `1px solid ${role === 'employer' ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  color: role === 'employer' ? 'var(--accent-hover)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Building size={20} />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Hire Talent</span>
              </button>
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="reg-name">Full Name</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-name"
                type="text"
                required
                placeholder="Bharath A S"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
              <User
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          {role === 'seeker' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="reg-dob">Date of Birth</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="reg-dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  />
                  <Calendar
                    size={16}
                    color="var(--text-muted)"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="reg-phone">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    placeholder="+91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  />
                  <Phone
                    size={16}
                    color="var(--text-muted)"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="reg-email">Work or Personal Email</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
              <Mail
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="reg-password">Password (min. 8 characters)</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
              <Lock
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          {role === 'seeker' && (
            <InterestSkillsSelector
              interestedIn={interestedIn}
              onInterestedInChange={setInterestedIn}
              skills={skills}
              onSkillsChange={setSkills}
              required
            />
          )}

          <Button type="submit" variant="primary" size="lg" loading={loading} style={{ width: '100%', marginTop: '8px' }}>
            <span>Create {role === 'employer' ? 'Employer' : 'Candidate'} Account</span>
            <ArrowRight size={16} />
          </Button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: 'var(--space-6) 0',
            color: 'var(--text-muted)',
            fontSize: 'var(--text-xs)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
          <span style={{ padding: '0 12px' }}>or continue with</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
        </div>

        <GoogleSignInButton
          role={role}
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        <div style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-hover)', fontWeight: 'var(--weight-medium)' }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
