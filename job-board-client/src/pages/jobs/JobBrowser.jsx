import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../hooks/useJobs';
import { JobCard } from '../../components/jobs/JobCard';
import { JobDetail } from '../../components/jobs/JobDetail';
import { JobFilters } from '../../components/jobs/JobFilters';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Briefcase,
  Compass,
  Layers,
} from 'lucide-react';

const PAGE_SIZE = 10;

export const JobBrowser = () => {
  const { user, isSeeker } = useAuth();
  const hasInterestProfile = Boolean(isSeeker && (user?.interestedIn || user?.skills?.length > 0));

  // View Mode: 'recommended' (interest & skill based) | 'all' (every open job)
  const [viewMode, setViewMode] = useState(hasInterestProfile ? 'recommended' : 'all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Standard filter state
  const [filters, setFilters] = useState({
    role: '',
    location: '',
    jobType: '',
    experienceLevel: '',
  });

  // Sync default mode when user loads
  useEffect(() => {
    if (hasInterestProfile) {
      setViewMode((prev) => prev || 'recommended');
    }
  }, [hasInterestProfile]);

  // Reset page when filters or mode change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedJobId(null);
  }, [filters, viewMode]);

  // Selected job for right detail panel
  const [selectedJobId, setSelectedJobId] = useState(null);

  // Mobile view state (below 900px, show detail only when a job is picked)
  const [mobileDetailActive, setMobileDetailActive] = useState(false);

  const queryParams = {
    ...filters,
    page: currentPage,
    limit: PAGE_SIZE,
    ...(viewMode === 'recommended' && hasInterestProfile
      ? {
          interest: user?.interestedIn || '',
          skills: Array.isArray(user?.skills) && user.skills.length > 0 ? user.skills.join(',') : '',
        }
      : {}),
  };

  const { data: standardData, isLoading } = useJobs(queryParams);
  const jobsList = standardData?.jobs || [];

  // Sync selected job if list changes and none selected
  useEffect(() => {
    if (jobsList.length > 0 && !selectedJobId) {
      setSelectedJobId(jobsList[0]._id);
    }
  }, [jobsList, selectedJobId]);

  const selectedJob = jobsList.find((j) => j._id === selectedJobId) || null;

  const handleSelectJob = (job) => {
    setSelectedJobId(job._id);
    setMobileDetailActive(true);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - var(--navbar-h))',
        backgroundColor: 'transparent',
      }}
    >
      {/* Top Controls Bar */}
      <div
        style={{
          backgroundColor: 'var(--bg-raised)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border)',
          padding: 'var(--space-3) var(--space-6)',
          zIndex: 10,
        }}
      >
        <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Mode Selector Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '3px',
                gap: '4px',
              }}
            >
              {hasInterestProfile && (
                <button
                  type="button"
                  onClick={() => setViewMode('recommended')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                    backgroundColor: viewMode === 'recommended' ? 'var(--accent-muted)' : 'transparent',
                    color: viewMode === 'recommended' ? 'var(--accent-hover)' : 'var(--text-muted)',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <Compass size={13} />
                  <span>
                    Recommended{user?.interestedIn ? ` (${user.interestedIn})` : ''}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setViewMode('all')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-medium)',
                  backgroundColor: viewMode === 'all' ? 'var(--bg-elevated)' : 'transparent',
                  color: viewMode === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Layers size={13} />
                <span>Show All Jobs</span>
              </button>
            </div>

            {viewMode === 'recommended' && hasInterestProfile && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Filtered by your interest &amp; selected skills
              </span>
            )}
          </div>

          {/* Standard Filters Bar */}
          <JobFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters({ role: '', location: '', jobType: '', experienceLevel: '' })}
          />
        </div>
      </div>

      {/* Main Split-View Workspace */}
      <div
        className="split-workspace"
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 420px) 1fr',
          overflow: 'hidden',
          maxWidth: 'var(--content-max)',
          width: '100%',
          margin: '0 auto',
        }}
      >
        {/* Left Column: Job Cards List */}
        <div
          className={`job-list-col ${mobileDetailActive ? 'mobile-hidden' : ''}`}
          style={{
            borderRight: '1px solid var(--border)',
            overflowY: 'auto',
            padding: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '4px' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {isLoading
                ? 'Loading...'
                : `${standardData?.total !== undefined ? standardData.total : jobsList.length} Opportunities`}
            </span>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)' }}>
                  <Skeleton width="65%" height="18px" style={{ marginBottom: '8px' }} />
                  <Skeleton width="40%" height="14px" style={{ marginBottom: '14px' }} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Skeleton width="60px" height="20px" />
                    <Skeleton width="70px" height="20px" />
                  </div>
                </div>
              ))}
            </div>
          ) : jobsList.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No matching opportunities"
              description={
                viewMode === 'recommended'
                  ? 'No jobs matched your current interest filters. Switch to "Show All Jobs" to explore every open listing.'
                  : 'Try adjusting your filters to discover more positions.'
              }
              action={
                viewMode === 'recommended' ? (
                  <Button variant="secondary" size="sm" onClick={() => setViewMode('all')}>
                    Show All Jobs
                  </Button>
                ) : null
              }
            />
          ) : (
            <>
              {jobsList.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  isSelected={job._id === selectedJobId}
                  onClick={() => handleSelectJob(job)}
                />
              ))}

              {standardData?.totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    padding: 'var(--space-3) var(--space-2)',
                    marginTop: 'var(--space-2)',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setSelectedJobId(null);
                      setCurrentPage((p) => p - 1);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px 14px',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-medium)',
                      backgroundColor: 'var(--bg-surface)',
                      color: currentPage === 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      opacity: currentPage === 1 ? 0.5 : 1,
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    Previous
                  </button>

                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-medium)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Page {currentPage} of {standardData.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage === standardData.totalPages}
                    onClick={() => {
                      setSelectedJobId(null);
                      setCurrentPage((p) => p + 1);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px 14px',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-medium)',
                      backgroundColor: 'var(--bg-surface)',
                      color: currentPage === standardData.totalPages ? 'var(--text-muted)' : 'var(--text-primary)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: currentPage === standardData.totalPages ? 'not-allowed' : 'pointer',
                      opacity: currentPage === standardData.totalPages ? 0.5 : 1,
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Job Detail Panel */}
        <div
          className={`job-detail-col ${!mobileDetailActive ? 'mobile-hidden' : ''}`}
          style={{
            backgroundColor: 'transparent',
            overflowY: 'auto',
            height: '100%',
          }}
        >
          <JobDetail
            job={selectedJob}
            onBackToList={() => setMobileDetailActive(false)}
            isMobileView={mobileDetailActive}
          />
        </div>
      </div>
    </div>
  );
};
