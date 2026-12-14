import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ListChecks } from 'lucide-react';
import {
  INVOICE_SERVICE_OPTIONS,
  normalizeSelectedServices
} from '../../config/invoiceServices.config';

interface Props {
  selectedServices: string[];
  onChange: (nextServices: string[]) => void;
}

export const ServiceMultiSelect: React.FC<Props> = ({ selectedServices, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const normalized = normalizeSelectedServices(selectedServices);
  const selectedSet = new Set<string>(normalized);
  const selectedCount = normalized.length;
  const allSelected = selectedCount === INVOICE_SERVICE_OPTIONS.length;

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleToggleService = (service: string) => {
    const next = selectedSet.has(service)
      ? normalized.filter((item) => item !== service)
      : normalizeSelectedServices([...normalized, service]);
    onChange(next);
  };

  const handleSelectAll = () => {
    onChange([...INVOICE_SERVICE_OPTIONS]);
  };

  const handleClearSelection = () => {
    onChange([]);
  };

  return (
    <div className="service-multiselect-wrap" ref={containerRef}>
      <button
        type="button"
        className={`service-multiselect-trigger ${isOpen ? 'open' : ''} ${selectedCount > 0 ? 'has-selection' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="service-trigger-left">
          <ListChecks size={15} className="service-trigger-icon" />
          <span className="service-trigger-label">Select Services</span>
          {selectedCount > 0 && (
            <span className="service-count-pill">{selectedCount} selected</span>
          )}
        </span>
        <ChevronDown
          size={15}
          className={`service-trigger-chevron ${isOpen ? 'rotated' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="service-multiselect-menu" role="listbox" aria-multiselectable="true">
          <div className="service-menu-actions">
            <button
              type="button"
              className="service-menu-action-btn"
              onClick={handleSelectAll}
              disabled={allSelected}
            >
              Select All
            </button>
            <button
              type="button"
              className="service-menu-action-btn danger"
              onClick={handleClearSelection}
              disabled={selectedCount === 0}
            >
              Clear Selection
            </button>
          </div>

          <div className="service-options-list">
            {INVOICE_SERVICE_OPTIONS.map((service) => {
              const isChecked = selectedSet.has(service);
              return (
                <label
                  key={service}
                  className={`service-option-row ${isChecked ? 'selected' : ''}`}
                >
                  <span className="service-option-left">
                    <input
                      type="checkbox"
                      className="service-option-checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleService(service)}
                    />
                    <span className="service-option-text">{service}</span>
                  </span>
                  {isChecked && (
                    <Check size={14} className="service-option-check" aria-hidden="true" />
                  )}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
