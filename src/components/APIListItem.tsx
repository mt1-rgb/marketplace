import React from 'react';
import { motion } from 'motion/react';
import { CompanyAPI, APIStatus } from '../types';
import { Icon } from './Icon';
import { DropdownMenu } from './DropdownMenu';

interface APIListItemProps {
  key?: string | number;
  api: CompanyAPI;
  onDownload: () => void;
  onActivate: () => void;
  onDeactivate: () => void;
  onUninstall: () => void;
  onOpenSettings: () => void;
  onOpenAnalytics: () => void;
  onOpenLogs: () => void;
  onOpenQueue: () => void;
  isDropdownOpen: boolean;
  onToggleDropdown: () => void;
  onCloseDropdown: () => void;
}

export function APIListItem({ 
  api, 
  onDownload, 
  onActivate, 
  onDeactivate,
  onUninstall, 
  onOpenSettings, 
  onOpenAnalytics,
  onOpenLogs,
  onOpenQueue,
  isDropdownOpen, 
  onToggleDropdown, 
  onCloseDropdown 
}: APIListItemProps) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="nx-api-list-item"
    >
      <div className="nx-list-logo-wrapper">
        <img 
          src={api.logo} 
          alt={api.name} 
          className="nx-list-api-logo"
          referrerPolicy="no-referrer"
        />
        {api.status === APIStatus.ACTIVE && (
          <div className="nx-list-status-badge">
            <Icon name="check" size={10} />
          </div>
        )}
      </div>

      <div className="nx-list-content">
        <div className="nx-list-title-row">
          <h3>{api.name}</h3>
          <div className="nx-tags-list">
            {api.tags?.map(tag => (
              <span key={tag} className="nx-tag-micro">{tag}</span>
            ))}
          </div>
          <span className="nx-category-tag">{api.category}</span>
          <span className="nx-category-tag" style={{ backgroundColor: 'var(--nx-indigo-50)', color: 'var(--nx-indigo-600)' }}>{api.price}</span>
          {api.hasFreeTrial && (
            <span className="nx-category-tag" style={{ backgroundColor: 'var(--nx-emerald-50)', color: 'var(--nx-emerald-700)' }}>Free Trial</span>
          )}
        </div>
        <p className="nx-list-description">{api.description}</p>
      </div>

      <div className="nx-list-version">
        <span className="nx-version-label">Version</span>
        <span className="nx-version-value">{api.version}</span>
      </div>

      <div className="nx-list-actions">
        {api.status === APIStatus.IDLE && (
          <button onClick={onDownload} className="nx-btn nx-btn-dark">
            <Icon name="download" size={16} />
            Download
          </button>
        )}

        {api.status === APIStatus.DOWNLOADING && (
          <button disabled className="nx-btn nx-btn-loading">
            <Icon name="loader" size={16} className="nx-animate-spin" />
            Downloading...
          </button>
        )}

        {(api.status === APIStatus.DOWNLOADED || api.status === APIStatus.ACTIVE) && (
          <>
            {api.status === APIStatus.DOWNLOADED ? (
              <button onClick={onActivate} className="nx-btn nx-btn-primary">
                <Icon name="play" size={16} />
                Activate
              </button>
            ) : (
              <button onClick={onDeactivate} className="nx-btn nx-deactivate-btn">
                <Icon name="x" size={16} />
                Deactivate
              </button>
            )}
            
            <button onClick={onOpenSettings} className="nx-btn-ghost" title="Settings">
              <Icon name="settings" size={18} />
            </button>

            <button onClick={onUninstall} className="nx-btn-ghost nx-btn-ghost-danger" title="Uninstall">
              <Icon name="trash" size={18} />
            </button>
          </>
        )}
        
        <div style={{ position: 'relative' }}>
          <button onClick={onToggleDropdown} className="nx-more-button" style={{ padding: '8px' }}>
            <Icon name="more" size={18} />
          </button>
          <DropdownMenu 
            api={api} 
            isOpen={isDropdownOpen} 
            onClose={onCloseDropdown} 
            onOpenSettings={onOpenSettings}
            onOpenAnalytics={onOpenAnalytics}
            onOpenLogs={onOpenLogs}
            onOpenQueue={onOpenQueue}
            onUninstall={onUninstall}
          />
        </div>
      </div>
    </motion.div>
  );
}
