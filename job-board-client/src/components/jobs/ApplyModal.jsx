import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useApplyToJob } from '../../hooks/useApplications';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Upload, FileCheck } from 'lucide-react';

export const ApplyModal = ({ isOpen, onClose, job }) => {
  const { user } = useAuth();
  const hasSavedResume = Boolean(user?.resumeUrl);

  const [resumeMode, setResumeMode] = useState(hasSavedResume ? 'saved' : 'file'); // 'saved' | 'file' | 'url'
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');

  const { mutate: apply, isPending } = useApplyToJob();
  const { success, error } = useToast();

  useEffect(() => {
    if (isOpen) {
      setResumeMode(user?.resumeUrl ? 'saved' : 'file');
    }
  }, [isOpen, user?.resumeUrl]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (resumeMode === 'file' && !file) {
      error('Please select a resume file to upload');
      return;
    }

    if (resumeMode === 'url' && !resumeUrl.trim()) {
      error('Please enter a valid resume URL');
      return;
    }

    const formAnswers = {
      coverNote: coverNote.trim(),
      yearsExperience: yearsExperience.trim(),
    };

    let data;
    if (resumeMode === 'file' && file) {
      data = new FormData();
      data.append('resume', file);
      data.append('formAnswers', JSON.stringify(formAnswers));
    } else if (resumeMode === 'saved' && user?.resumeUrl) {
      data = {
        resumeUrl: user.resumeUrl,
        formAnswers,
      };
    } else {
      data = {
        resumeUrl: resumeUrl.trim(),
        formAnswers,
      };
    }

    apply(
      { jobId: job._id, data },
      {
        onSuccess: () => {
          success(`Application submitted for ${job.title}!`);
          onClose();
          setFile(null);
          setResumeUrl('');
          setCoverNote('');
          setYearsExperience('');
        },
        onError: (err) => {
          error(err.response?.data?.message || 'Failed to submit application.');
        },
      }
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Apply to ${job?.title}`}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="resume-method-select">Resume Upload Option</label>
          <select
            id="resume-method-select"
            value={resumeMode}
            onChange={(e) => setResumeMode(e.target.value)}
          >
            {hasSavedResume && (
              <option value="saved">Use Saved Profile Resume</option>
            )}
            <option value="file">Upload Resume Document (.pdf, .doc, .docx)</option>
            <option value="url">Provide Resume Link (URL)</option>
          </select>
        </div>

        {resumeMode === 'saved' && hasSavedResume && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 14px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--green)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <FileCheck size={18} />
            <span>Your saved profile resume will be attached to this application.</span>
          </div>
        )}

        {resumeMode === 'file' && (
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="resume-file">Resume File (.pdf, .doc, .docx)</label>
            <div
              style={{
                border: `1px dashed ${isDragging ? 'var(--accent)' : 'var(--border-strong)'}`,
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-6)',
                textAlign: 'center',
                backgroundColor: isDragging ? 'var(--accent-muted)' : 'var(--bg-elevated)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
              onClick={() => document.getElementById('resume-file').click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
                const droppedFile = e.dataTransfer?.files?.[0];
                if (droppedFile) {
                  setFile(droppedFile);
                }
              }}
            >
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                style={{ display: 'none' }}
              />
              {file ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--green)' }}>
                  <FileCheck size={20} />
                  <span style={{ fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-sm)' }}>
                    {file.name}
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <Upload size={24} color="var(--text-muted)" />
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    Drag &amp; drop or click to select resume from your device
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    PDF, DOC, DOCX up to 5MB
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {resumeMode === 'url' && (
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="resume-url">Public Resume Link</label>
            <input
              id="resume-url"
              type="url"
              placeholder="https://example.com/my-resume.pdf or LinkedIn profile"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              required
            />
          </div>
        )}

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="years-exp">Years of Relevant Experience (Optional)</label>
          <input
            id="years-exp"
            type="text"
            placeholder="e.g. 4 years in React & TypeScript"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="cover-note">Note to the Employer (Optional)</label>
          <textarea
            id="cover-note"
            rows={3}
            placeholder="Briefly describe why your experience makes you a strong fit for this position..."
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isPending}>
            Submit Application
          </Button>
        </div>
      </form>
    </Modal>
  );
};
