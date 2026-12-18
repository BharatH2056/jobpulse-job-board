import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  ArrowRight,
  Compass,
  CheckCircle2,
  FileText,
} from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Compass,
    label: 'ROLE & SKILL MATCHING',
    title: 'Curated For Your Career Track',
    description:
      'Pick your area of interest and relevant skills right when you sign in to see roles tailored to what you actually want to do.',
    color: 'var(--accent)',
    bg: 'var(--accent-muted)',
  },
  {
    icon: CheckCircle2,
    label: 'SKILL-GAP INSIGHTS',
    title: 'Know Where You Stand Instantly',
    description:
      'Compare your profile skills against every job requirement at a glance so you can apply with confidence.',
    color: 'var(--blue)',
    bg: 'var(--blue-bg)',
  },
  {
    icon: FileText,
    label: 'RESUME & TRACKING',
    title: 'One-Click Apply & Live Status',
    description:
      'Save your resume in your profile or attach a new one per application, and track Reviewed, Accepted, or Declined updates in real time.',
    color: 'var(--green)',
    bg: 'var(--green-bg)',
  },
];

export const Landing = () => {
  const { isAuthenticated, isEmployer } = useAuth();

  const exploreTarget = isAuthenticated ? '/jobs' : '/login';
  const postJobTarget = isAuthenticated ? (isEmployer ? '/employer/jobs/new' : '/login') : '/login';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: '64px' }}>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          padding: '72px 0 48px',
          overflow: 'hidden',
        }}
      >
        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'center',
            maxWidth: '860px',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(36px, 5.5vw, 58px)',
              fontWeight: 'var(--weight-bold)',
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
              marginBottom: 'var(--space-6)',
              color: 'var(--text-primary)',
            }}
          >
            Find Jobs Tailored to Your{' '}
            <span style={{ color: 'var(--accent)' }}>Interests &amp; Skills</span>
          </h1>

          <p
            style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              margin: '0 auto var(--space-8)',
              maxWidth: '640px',
            }}
          >
            Choose your career interest and skills when you sign in to get curated job
            recommendations, compare your skills against each role, upload your resume, and
            track every application in one glassmorphic workspace.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            <Link to={exploreTarget} style={{ textDecoration: 'none' }}>
              <Button size="lg" variant="primary" style={{ gap: '8px' }}>
                <Search size={18} />
                <span>Explore Opportunities</span>
                <ArrowRight size={16} />
              </Button>
            </Link>

            {(!isAuthenticated || isEmployer) && (
              <Link to={postJobTarget} style={{ textDecoration: 'none' }}>
                <Button size="lg" variant="secondary">
                  Post a Job Listing
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Glass Feature Cards */}
      <section className="container" style={{ maxWidth: '1080px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                style={{
                  background: `linear-gradient(145deg, ${item.bg}, var(--bg-surface) 55%)`,
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--space-6)',
                  boxShadow: 'var(--shadow-md), var(--glass-highlight)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 'var(--weight-semibold)',
                      letterSpacing: '0.06em',
                      color: item.color,
                    }}
                  >
                    {item.label}
                  </span>
                </div>

                <h3 style={{ fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>
                  {item.title}
                </h3>

                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
