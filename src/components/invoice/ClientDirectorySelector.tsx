import React, { useMemo, useState } from 'react';
import { Check, Mail, MapPin, Phone, Search, User, Users, X } from 'lucide-react';
import type { ClientDirectoryEntry, InvoiceClientInfo } from '../../types/invoice';
import { findSelectedClient } from '../../config/clientDirectory.config';

interface Props {
  clients: ClientDirectoryEntry[];
  clientInfo: InvoiceClientInfo;
  onSelectClient: (client: ClientDirectoryEntry) => void;
}

export const ClientDirectorySelector: React.FC<Props> = ({
  clients,
  clientInfo,
  onSelectClient
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const selectedClient = useMemo(
    () => findSelectedClient(clientInfo, clients),
    [clientInfo, clients]
  );

  const filteredClients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return clients;
    return clients.filter((client) =>
      client.organizationName.toLowerCase().includes(query)
    );
  }, [clients, searchQuery]);

  if (clients.length === 0) {
    return null;
  }

  return (
    <section className="form-section-card client-directory-section" aria-label="Select Client">
      <div className="form-section-header-row">
        <div className="form-section-header">
          <Users size={16} className="text-primary-accent" />
          <h3>Select Client</h3>
        </div>
        {selectedClient && (
          <span className="client-selected-badge">
            <Check size={12} strokeWidth={3} />
            <span>{selectedClient.organizationName}</span>
          </span>
        )}
      </div>

      <p className="form-section-hint">
        Click a saved client card to auto-fill Bill To details, or edit fields manually below.
      </p>

      <div className="client-search-wrap">
        <Search size={14} className="client-search-icon" aria-hidden="true" />
        <input
          type="text"
          className="form-input client-search-input"
          placeholder="Search clients by organization name..."
          aria-label="Search clients by organization name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="client-search-clear"
            onClick={() => setSearchQuery('')}
            title="Clear client search"
            aria-label="Clear client search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {filteredClients.length > 0 ? (
        <div className="client-cards-grid" role="group" aria-label="Client Directory">
          {filteredClients.map((client) => {
            const isSelected = selectedClient?.id === client.id;

            return (
              <button
                key={client.id}
                type="button"
                className={`client-directory-card ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectClient(client)}
                aria-pressed={isSelected}
              >
                <div className="client-card-top">
                  <span className="client-card-org">{client.organizationName}</span>
                  <span className="client-card-check" aria-hidden="true">
                    {isSelected && <Check size={12} strokeWidth={3} />}
                  </span>
                </div>

                <div className="client-card-meta">
                  <div className="client-meta-row">
                    <User size={12} className="client-meta-icon" aria-hidden="true" />
                    <span className="client-meta-text">{client.contactPerson}</span>
                  </div>
                  <div className="client-meta-row">
                    <Phone size={12} className="client-meta-icon" aria-hidden="true" />
                    <span className="client-meta-text">{client.phone}</span>
                  </div>
                  <div className="client-meta-row">
                    <Mail size={12} className="client-meta-icon" aria-hidden="true" />
                    <span className="client-meta-text client-meta-email">{client.email}</span>
                  </div>
                  <div className="client-meta-row client-meta-address-row">
                    <MapPin size={12} className="client-meta-icon" aria-hidden="true" />
                    <span className="client-meta-text client-meta-address">{client.billingAddress}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="client-search-empty">
          No saved clients match &ldquo;{searchQuery.trim()}&rdquo;. You can still enter client details manually in Bill To.
        </div>
      )}
    </section>
  );
};
