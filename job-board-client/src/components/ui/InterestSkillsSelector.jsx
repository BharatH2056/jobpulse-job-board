import React, { useState } from 'react';
import { INTEREST_OPTIONS, SKILLS_BY_INTEREST } from '../../constants/interests';
import { ChevronDown, Plus, X } from 'lucide-react';

/**
 * Reusable LinkedIn-style Interested-In dropdown + dynamic role-specific skills dropdown/checklist
 * with an "Other" checkbox for entering custom skills.
 */
export const InterestSkillsSelector = ({
  interestedIn,
  onInterestedInChange,
  skills,
  onSkillsChange,
  required = false,
}) => {
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  const [otherChecked, setOtherChecked] = useState(false);
  const [customSkillInput, setCustomSkillInput] = useState('');

  const availableSkills = SKILLS_BY_INTEREST[interestedIn] || [];

  const handleInterestChange = (value) => {
    onInterestedInChange(value);
    const nextSuggested = SKILLS_BY_INTEREST[value] || [];
    // Keep only skills that still belong to the new role or custom skills if Other is checked
    if (value === 'Other') {
      setOtherChecked(true);
    } else {
      onSkillsChange(skills.filter((s) => nextSuggested.includes(s)));
    }
    setSkillsDropdownOpen(true);
  };

  const toggleSkill = (skill) => {
    if (skills.includes(skill)) {
      onSkillsChange(skills.filter((s) => s !== skill));
    } else {
      onSkillsChange([...skills, skill]);
    }
  };

  const addCustomSkills = () => {
    const entries = customSkillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !skills.includes(s));
    if (entries.length > 0) {
      onSkillsChange([...skills, ...entries]);
    }
    setCustomSkillInput('');
  };

  const handleCustomKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomSkills();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Interested In Dropdown */}
      <div className="form-group" style={{ margin: 0 }}>
        <label htmlFor="interested-in-select">Interested In</label>
        <select
          id="interested-in-select"
          required={required}
          value={interestedIn}
          onChange={(e) => handleInterestChange(e.target.value)}
        >
          <option value="">Select your area of interest...</option>
          {INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {/* Role-Specific Skills Dropdown */}
      {interestedIn && (
        <div className="form-group" style={{ margin: 0 }}>
          <label>Skills ({interestedIn})</label>

          <button
            type="button"
            onClick={() => setSkillsDropdownOpen((prev) => !prev)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-md)',
              color: skills.length > 0 ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: 'var(--text-sm)',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span>
              {skills.length > 0
                ? `${skills.length} skill${skills.length === 1 ? '' : 's'} selected`
                : availableSkills.length > 0
                  ? `Select ${interestedIn} skills...`
                  : 'Add your custom skills...'}
            </span>
            <ChevronDown
              size={16}
              style={{
                transform: skillsDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.15s ease',
              }}
            />
          </button>

          {skillsDropdownOpen && (
            <div
              style={{
                marginTop: '6px',
                padding: '12px',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                maxHeight: '240px',
                overflowY: 'auto',
              }}
            >
              {availableSkills.length > 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                    gap: '8px',
                  }}
                >
                  {availableSkills.map((skill) => {
                    const checked = skills.includes(skill);
                    return (
                      <label
                        key={skill}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          margin: 0,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSkill(skill)}
                          style={{ width: 'auto', margin: 0, accentColor: 'var(--accent)' }}
                        />
                        <span>{skill}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Other checkbox */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--accent-hover)',
                  fontWeight: 'var(--weight-medium)',
                  cursor: 'pointer',
                  paddingTop: availableSkills.length > 0 ? '8px' : 0,
                  borderTop: availableSkills.length > 0 ? '1px solid var(--border)' : 'none',
                  margin: 0,
                }}
              >
                <input
                  type="checkbox"
                  checked={otherChecked}
                  onChange={(e) => setOtherChecked(e.target.checked)}
                  style={{ width: 'auto', margin: 0, accentColor: 'var(--accent)' }}
                />
                <span>Other (add skills not listed above)</span>
              </label>

              {otherChecked && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Type skill(s) separated by commas, e.g. LangChain, FastAPI"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={handleCustomKeyDown}
                    style={{ flex: 1, fontSize: 'var(--text-xs)' }}
                  />
                  <button
                    type="button"
                    onClick={addCustomSkills}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0 12px',
                      backgroundColor: 'var(--accent)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      fontSize: 'var(--text-xs)',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Selected Skill Chips */}
          {skills.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              {skills.map((skill) => (
                <span
                  key={skill}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    backgroundColor: 'var(--accent-muted)',
                    color: 'var(--accent-hover)',
                    border: '1px solid var(--border-accent)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                  }}
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() => toggleSkill(skill)}
                    style={{
                      display: 'inline-flex',
                      background: 'transparent',
                      border: 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
