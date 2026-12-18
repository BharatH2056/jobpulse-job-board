import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useUpdateProfile } from '../hooks/useProfile';
import { Button } from '../components/ui/Button';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { InterestSkillsSelector } from '../components/ui/InterestSkillsSelector';
import { Lock, Mail, ArrowRight, User, Phone, Calendar } from 'lucide-react';

const needsSeekerOnboarding = (user) =>
  user?.role === 'seeker' && (!user.interestedIn || !user.dob || !user.phone);

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // LinkedIn-style onboarding state (shown on /login if seeker details are incomplete)
  const [onboardingUser, setOnboardingUser] = useState(null);
  const [profileName, setProfileName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [interestedIn, setInterestedIn] = useState('');
  const [skills, setSkills] = useState([]);

  const { login, setAuthSession } = useAuth();
  const { mutate: updateProfile, isPending: isSavingProfile } = useUpdateProfile();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterAuth = (user) => {
    const destination =
      location.state?.from?.pathname ||
      (user?.role === 'employer' ? '/employer/dashboard' : user?.role === 'admin' ? '/admin' : '/jobs');
    navigate(destination, { replace: true });
  };

  const startOnboardingOrRedirect = (user) => {
    if (needsSeekerOnboarding(user)) {
      setOnboardingUser(user);
      setProfileName(user.name || '');
      setDob(user.dob || '');
      setPhone(user.phone || '');
      setInterestedIn(user.interestedIn || '');
      setSkills(user.skills || []);
      return;
    }
    success(`Welcome back, ${user?.name || 'User'}!`);
    redirectAfterAuth(user);
  };

  const handleGoogleSuccess = (data) => {
    setAuthSession({ token: data.token, user: data.user });
    startOnboardingOrRedirect(data.user);
  };

  const handleGoogleError = (err) => {
    setErrorMsg(err.response?.data?.message || 'Google sign-in failed. Please try again.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const data = await login({ email: email.trim(), password });
      startOnboardingOrRedirect(data.user);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingSubmit = (e) => {
    e.preventDefault();
    if (!profileName.trim() || !dob || !phone.trim() || !interestedIn) {
      error('Please fill in your name, date of birth, phone number, and area of interest.');
      return;
    }

    updateProfile(
      {
        name: profileName.trim(),
        dob,
        phone: phone.trim(),
        interestedIn,
        skills,
      },
      {
        onSuccess: (data) => {
          success(`Welcome, ${data.user?.name || profileName}! Your personalized jobs are ready.`);
          redirectAfterAuth(data.user || onboardingUser);
        },
        onError: (err) => {
          error(err.response?.data?.message || 'Failed to save your details.');
        },
      }
    );
  };

  if (onboardingUser) {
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
            maxWidth: '520px',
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
              Complete Your Profile
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              Tell us about yourself so we can recommend jobs tailored to your interest and skills
            </p>
          </div>

          <form onSubmit={handleOnboardingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label htmlFor="onboard-name">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="onboard-name"
                  type="text"
                  required
                  placeholder="Bharath A S"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  style={{ paddingLeft: '36px' }}
                />
                <User
                  size={16}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="onboard-dob">Date of Birth</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="onboard-dob"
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
                <label htmlFor="onboard-phone">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="onboard-phone"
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

            <div className="form-group" style={{ margin: 0 }}>
              <label htmlFor="onboard-email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="onboard-email"
                  type="email"
                  disabled
                  value={onboardingUser.email || ''}
                  style={{ paddingLeft: '36px', opacity: 0.7 }}
                />
                <Mail
                  size={16}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            </div>

            <InterestSkillsSelector
              interestedIn={interestedIn}
              onInterestedInChange={setInterestedIn}
              skills={skills}
              onSkillsChange={setSkills}
              required
            />

            <Button type="submit" variant="primary" size="lg" loading={isSavingProfile} style={{ width: '100%', marginTop: '8px' }}>
              <span>Save & View Recommended Jobs</span>
              <ArrowRight size={16} />
            </Button>
          </form>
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
          maxWidth: '420px',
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
            Welcome Back
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Sign in to your JobPulse account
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
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="login-email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-email"
                type="email"
                required
                placeholder="name@company.com"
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
            <label htmlFor="login-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type="password"
                required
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

          <Button type="submit" variant="primary" size="lg" loading={loading} style={{ width: '100%', marginTop: '8px' }}>
            <span>Sign In</span>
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
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        <div style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent-hover)', fontWeight: 'var(--weight-medium)' }}>
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};
