import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { APIStatus, CompanyAPI } from './types';
import { useCompanyAPIStore } from './config';
import AnalyticsPage from './pages/AnalyticsPage';
import LogsPage from './pages/LogsPage';
import QueuePage from './pages/QueuePage';
import SupportPage from './pages/SupportPage';
import MarketplacePage from './pages/MarketplacePage';
import { Icon } from './components/Icon';
import { APICard } from './components/APICard';
import { APIListItem } from './components/APIListItem';
import { SettingsModal } from './components/SettingsModal';
import { GeneralSettings } from './components/GeneralSettings';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { LicenseGate } from './components/LicenseGate';
import { useAppStore } from './store/appStore';
import { ajaxRequest } from './helpers/ajaxHelper';
import ApiCardLoader from './components/ApiCardLoader';
import { tr, use } from 'motion/react-client';

export default function App() {
  const apis = useCompanyAPIStore(state => state.apis);
  const apisLoading = useCompanyAPIStore(state => state.loading);
  const fetchCompanyAPIs = useCompanyAPIStore(state => state.fetchCompanyAPIs);

  React.useEffect(() => {
    fetchCompanyAPIs();
  }, [fetchCompanyAPIs]);

  const [searchQuery, setSearchQuery] = useState('');
  const [ApiLoading, setApiLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState<'marketplace' | 'analytics' | 'logs' | 'queue' | 'support'>('marketplace');
  const [selectedApiForSettings, setSelectedApiForSettings] = useState<CompanyAPI | null>(null);
  const [selectedApiForLogs, setSelectedApiForLogs] = useState<CompanyAPI | null>(null);
  const [selectedApiForQueue, setSelectedApiForQueue] = useState<CompanyAPI | null>(null);
  const [apiToDelete, setApiToDelete] = useState<CompanyAPI | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showGeneralSettings, setShowGeneralSettings] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [licenseKey, setLicenseKey] = useState('');
  const [selectedPricingType, setSelectedPricingType] = useState<'All' | 'Free' | 'Paid'>('All');
  const [supportTicketPreFill, setSupportTicketPreFill] = useState<{ subject: string, description: string, category: string } | null>(null);
  const [hasNewSupportResponse, setHasNewSupportResponse] = useState(true); // Mocking a new response
  const [notifications, setNotifications] = useState<{ id: string, message: string, type: 'warning' | 'info' }[]>([
    { id: '1', message: 'System maintenance scheduled for Sunday at 02:00 AM UTC.', type: 'info' },
    { id: '2', message: 'Your Stripe Connect API key is expiring in 3 days.', type: 'warning' }
  ]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const setApiStatus = (id: string, status: APIStatus, data = {}) => {
    // Update in zustand store
    useCompanyAPIStore.setState(state => ({
      apis: state.apis.map(api =>
        api.id === id ? { ...api, status } : api
      )
    }));
    // Send update to server (AJAX call)
    if (data) {
      return ajaxRequest({
        type: 'ps_update_api_status',
        data: { api_id: id, status, ...data }
      });
    }

  };


  const LicenceKey = () => {
    ajaxRequest({
      type: 'POST',
      action: 'ps_license_key',
      data: {},
    }).then((res) => {
      if (res?.success && res?.data?.licenseKey) {
        setLicenseKey(res.data.licenseKey);
      }
    });
  };

  
  const handleDownload = (id: string) => {
    if (!licenseValid) {
      setShowLicenseGate(true);
    }
    else {
      setApiStatus(id, APIStatus.DOWNLOADING).then((res) => {
        if (res && res.success) {
          setApiStatus(id, APIStatus.DOWNLOADED, false);
        } else {
          setApiStatus(id, APIStatus.IDLE, false);
          // Optionally show error notification
        }
      });
    }
  };

  const handleActivate = (id: string) => {
    if (!licenseValid) {
      setShowLicenseGate(true);
    }
    else {
      setApiStatus(id, APIStatus.ACTIVE);
    }
  };

  const handleDeactivate = (id: string) => {
    setApiStatus(id, APIStatus.DOWNLOADED);
  };

  const handleUninstall = (id: string, removeAllData: boolean = false) => {
    if (!licenseValid) {
      setShowLicenseGate(true);
      return;
    }
    setApiStatus(id, APIStatus.IDLE, { removeAllData }).then(() => {
      setApiToDelete(null);
    });
  }
  const handleSaveSettings = (id: string, settings: Record<string, any>, version: string) => {
    setSelectedApiForSettings(null);
    // Send update to server (AJAX call)
    ajaxRequest({
      type: 'ps_update_api_settings',
      data: { api_id: id, settings: JSON.stringify(settings), version }
    }).then((res) => {
      console.log('Settings update response:', res);
      if (res && res.success && res.data && res.data.apis) {

        useCompanyAPIStore.setState({ apis: res.data.apis });
      }
    });
  };

  const allTags = Array.from(new Set(apis.flatMap(api => api.tags || [])));

  const filteredApis = apis.filter(api => {
    const matchesSearch = api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || (api.tags && api.tags.includes(selectedTag));
    const matchesPricing = selectedPricingType === 'All' || api.pricingType === selectedPricingType;
    return matchesSearch && matchesTag && matchesPricing;
  });

  useEffect(() => {
    if (filteredApis.length > 0) {
      setApiLoading(false);
    }
  }, [filteredApis]);
  const handleRequestCustom = () => {
    setSupportTicketPreFill({
      subject: 'Custom Plugin/API Request',
      description: 'I am looking for a custom integration for: \n\n[Please describe the service or functionality you need]',
      category: 'Custom Development'
    });
    setCurrentPage('support');
  };

  const licenseValid = useAppStore(state => state.licenseValid);
  const loading = useAppStore(state => state.loading);
  const [showLicenseGate, setShowLicenseGate] = useState(false);

  React.useEffect(() => {

    if (!loading && !licenseValid) {
      setShowLicenseGate(true);
    } else {
      setShowLicenseGate(false);
    }
  }, [licenseValid, loading]);
  const Loading = () => {
    return (
      <>
        <ApiCardLoader />
        <ApiCardLoader />

      </>
    )
  }
  return (
    <div className="nx-app-root">
      <AnimatePresence>
        {showLicenseGate && !licenseValid && (
          <LicenseGate
            onValidated={() => {
              setShowLicenseGate(false);
            }}
            onClose={() => setShowLicenseGate(false)}
          />
        )}
      </AnimatePresence>

      <main className="nx-main-content">
        <AnimatePresence>
          {notifications.length > 0 && currentPage === 'marketplace' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="nx-notifications-container"
            >
              {notifications.map(n => (
                <div key={n.id} className={`nx-notification-banner nx-notification-${n.type}`}>
                  <div className="nx-notification-content">
                    <Icon name={n.type === 'warning' ? 'shield' : 'bell'} size={16} />
                    <span>{n.message}</span>
                  </div>
                  <button onClick={() => dismissNotification(n.id)} className="nx-notification-close">
                    <Icon name="x" size={14} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {currentPage === 'marketplace' ? (
            <MarketplacePage
              onRequestCustom={handleRequestCustom}
              onOpenSupport={() => {
                setCurrentPage('support');
                setHasNewSupportResponse(false);
                setSupportTicketPreFill(null);
              }}
              onOpenSettings={(api) => {
                if (!licenseValid) {
                  setShowLicenseGate(true);
                } else {
                  setSelectedApiForSettings(api);
                }
              }}
              onOpenAnalytics={(api) => setCurrentPage('analytics')}
              onOpenLogs={(api) => {
                setSelectedApiForLogs(api);
                setCurrentPage('logs');
              }}
              onOpenQueue={(api) => {
                setSelectedApiForQueue(api);
                setCurrentPage('queue');
              }}
              onOpenApiSettings={(id, action) => {
                if (!licenseValid) {
                  setShowLicenseGate(true);
                } else {
                  if (action === 'download') handleDownload(id);
                  if (action === 'activate') handleActivate(id);
                  if (action === 'deactivate') handleDeactivate(id);
                }
              }}
              onDeleteApi={setApiToDelete}
              licenseKey={licenseKey}
              showGeneralSettings={showGeneralSettings}
              setShowGeneralSettings={setShowGeneralSettings}
              notifications={notifications}
              dismissNotification={dismissNotification}
              hasNewSupportResponse={hasNewSupportResponse}
              setHasNewSupportResponse={setHasNewSupportResponse}
              setSupportTicketPreFill={setSupportTicketPreFill}
            />
          ) : currentPage === 'analytics' ? (
            <AnalyticsPage onBack={() => setCurrentPage('marketplace')} />
          ) : currentPage === 'logs' ? (
            selectedApiForLogs && (
              <LogsPage
                api={selectedApiForLogs}
                onBack={() => {
                  setCurrentPage('marketplace');
                  setSelectedApiForLogs(null);
                }}
              />
            )
          ) : currentPage === 'queue' ? (
            selectedApiForQueue && (
              <QueuePage
                api={selectedApiForQueue}
                onBack={() => {
                  setCurrentPage('marketplace');
                  setSelectedApiForQueue(null);
                }}
              />
            )
          ) : (
            <SupportPage
              onBack={() => {
                setCurrentPage('marketplace');
                setSupportTicketPreFill(null);
              }}
              initialTicketData={supportTicketPreFill || undefined}
            />
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {selectedApiForSettings && (
          <SettingsModal
            api={selectedApiForSettings}
            onClose={() => setSelectedApiForSettings(null)}
            onSave={handleSaveSettings}
          />
        )}
        {apiToDelete && (
          <DeleteConfirmationModal
            api={apiToDelete}
            onClose={() => setApiToDelete(null)}
            onConfirm={(removeAllData) => handleUninstall(apiToDelete.id, removeAllData)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
