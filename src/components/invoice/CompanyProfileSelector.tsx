import React, { useRef, useState } from 'react';
import {
  Building2,
  Check,
  Globe,
  Image as ImageIcon,
  RotateCcw,
  Settings2,
  Upload
} from 'lucide-react';
import type { CompanyProfileId, CompanyProfileOverrides } from '../../types/invoice';
import {
  COMPANY_PROFILE_LIST,
  DEFAULT_COMPANY_ID,
  getCompanyProfile
} from '../../config/companyProfiles.config';

interface Props {
  selectedCompanyId?: CompanyProfileId;
  overrides: CompanyProfileOverrides;
  onSelectCompany: (companyId: CompanyProfileId) => void;
  onUpdateOverrides: (updated: CompanyProfileOverrides) => void;
}

export const CompanyProfileSelector: React.FC<Props> = ({
  selectedCompanyId = DEFAULT_COMPANY_ID,
  overrides,
  onSelectCompany,
  onUpdateOverrides
}) => {
  const [manageOpen, setManageOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProfile = getCompanyProfile(selectedCompanyId, overrides);
  const activeOverride = overrides[activeProfile.id];
  const hasCustomLogo = Boolean(activeOverride?.logoPath);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError('Please choose a logo image under 2 MB.');
      return;
    }

    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      onUpdateOverrides({
        ...overrides,
        [activeProfile.id]: {
          ...overrides[activeProfile.id],
          logoPath: result
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const handleResetLogo = () => {
    const current = overrides[activeProfile.id];
    if (!current) return;
    const { logoPath: _removed, ...rest } = current;
    const nextOverrides: CompanyProfileOverrides = { ...overrides };
    if (Object.keys(rest).length === 0) {
      delete nextOverrides[activeProfile.id];
    } else {
      nextOverrides[activeProfile.id] = rest;
    }
    setUploadError('');
    onUpdateOverrides(nextOverrides);
  };

  const handleWebsiteChange = (value: string) => {
    onUpdateOverrides({
      ...overrides,
      [activeProfile.id]: {
        ...overrides[activeProfile.id],
        website: value
      }
    });
  };

  return (
    <div className="form-section-card company-profile-section">
      <div className="form-section-header-row">
        <div className="form-section-header">
          <Building2 size={16} className="text-primary-accent" />
          <h3>Select Company Profile</h3>
        </div>
        <button
          type="button"
          className={`btn-manage-logos ${manageOpen ? 'active' : ''}`}
          onClick={() => setManageOpen((prev) => !prev)}
          title="Update company logo or optional website"
        >
          <Settings2 size={13} />
          <span>Manage Logos</span>
        </button>
      </div>
      <p className="form-section-hint">
        Choose the issuing company for this invoice. Header branding, logo, and contact details update immediately without resetting client or line items.
      </p>

      <div className="company-cards-grid" role="radiogroup" aria-label="Select Company Profile">
        {COMPANY_PROFILE_LIST.map((baseProfile) => {
          const profile = getCompanyProfile(baseProfile.id, overrides);
          const isSelected = activeProfile.id === profile.id;

          return (
            <button
              key={profile.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`company-profile-card ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                setUploadError('');
                onSelectCompany(profile.id);
              }}
            >
              <span className="company-card-check" aria-hidden="true">
                {isSelected && <Check size={12} strokeWidth={3} />}
              </span>

              <div className="company-card-logo-box">
                <img
                  src={profile.logoPath}
                  alt={profile.companyName}
                  className="company-card-logo-img"
                />
              </div>

              <div className="company-card-info">
                <span className="company-card-name">{profile.companyName}</span>
                <span className="company-card-subtitle">{profile.subtitle}</span>
              </div>
            </button>
          );
        })}
      </div>

      {manageOpen && (
        <div className="company-logo-manager">
          <div className="logo-manager-row">
            <div className="logo-manager-preview-wrap">
              <img
                src={activeProfile.logoPath}
                alt={`${activeProfile.companyName} current logo`}
                className="logo-manager-preview-img"
              />
            </div>

            <div className="logo-manager-controls">
              <div className="logo-manager-title">
                <ImageIcon size={13} />
                <span>
                  Logo for <strong>{activeProfile.companyName}</strong>
                </span>
              </div>
              <div className="logo-manager-actions">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="sr-only-file-input"
                  onChange={handleLogoFileChange}
                />
                <button
                  type="button"
                  className="btn-logo-action"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} />
                  <span>{hasCustomLogo ? 'Replace Logo' : 'Upload Custom Logo'}</span>
                </button>
                {hasCustomLogo && (
                  <button
                    type="button"
                    className="btn-logo-action btn-logo-reset"
                    onClick={handleResetLogo}
                  >
                    <RotateCcw size={13} />
                    <span>Reset Default</span>
                  </button>
                )}
              </div>
              {uploadError && <p className="logo-upload-error">{uploadError}</p>}
            </div>
          </div>

          <div className="company-website-config">
            <label className="field-label" htmlFor={`website-config-${activeProfile.id}`}>
              <Globe size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
              Website for {activeProfile.companyName} (Optional)
            </label>
            <input
              id={`website-config-${activeProfile.id}`}
              type="text"
              className="form-input"
              placeholder="Leave blank to hide website on invoice (e.g. ottobon.in)"
              value={activeOverride?.website !== undefined ? activeOverride.website : (activeProfile.website || '')}
              onChange={(e) => handleWebsiteChange(e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
