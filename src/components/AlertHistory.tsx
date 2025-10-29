// Alert History Component
import React, { useState, useEffect } from 'react';
import { Alert, MissedItem, AlertType, AlertStatus, AlertHistoryFilter } from '../types/alertTypes';
import { alertService } from '../services/alertService';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

interface AlertHistoryProps {
  userLanguage?: 'en' | 'hi';
}

const AlertHistory: React.FC<AlertHistoryProps> = ({ userLanguage = 'en' }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [missedItems, setMissedItems] = useState<MissedItem[]>([]);
  const [filter, setFilter] = useState<AlertHistoryFilter>({
    startDate: subDays(new Date(), 30),
    endDate: new Date()
  });
  const [activeTab, setActiveTab] = useState<'alerts' | 'missed'>('alerts');
  const [selectedType, setSelectedType] = useState<AlertType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<AlertStatus | 'all'>('all');

  useEffect(() => {
    const unsubscribe = alertService.subscribe((data) => {
      setAlerts(data.alerts);
      setMissedItems(data.missedItems);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const filteredAlerts = alertService.getAlerts({
      ...filter,
      type: selectedType === 'all' ? undefined : selectedType,
      status: selectedStatus === 'all' ? undefined : selectedStatus
    });
    setAlerts(filteredAlerts);

    const filteredMissed = alertService.getMissedItems(filter.startDate, filter.endDate);
    setMissedItems(filteredMissed);
  }, [filter, selectedType, selectedStatus]);

  const handleAcknowledge = (alertId: string) => {
    alertService.acknowledgeAlert(alertId, 'user');
  };

  const handleIgnore = (alertId: string) => {
    alertService.ignoreAlert(alertId);
  };

  const handleEscalate = (alertId: string) => {
    // For now, escalate to primary caregiver
    alertService.escalateAlert(alertId, 'primary_caregiver');
  };

  const getStatusBadgeStyle = (status: AlertStatus) => {
    const styles: Record<AlertStatus, any> = {
      pending: { background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' },
      acknowledged: { background: '#d1fae5', color: '#065f46', border: '1px solid #10b981' },
      ignored: { background: '#fee2e2', color: '#991b1b', border: '1px solid #ef4444' },
      escalated: { background: '#dbeafe', color: '#1e40af', border: '1px solid #3b82f6' }
    };
    return styles[status] || styles.pending;
  };

  const getTypeIcon = (type: AlertType) => {
    const icons: Record<AlertType, string> = {
      meal: '🍽️',
      medicine: '💊',
      appointment: '📅'
    };
    return icons[type];
  };

  const getDeliveryMethodText = (method: string) => {
    if (userLanguage === 'hi') {
      const translations: Record<string, string> = {
        chatbot: 'चैटबॉट के माध्यम से उपयोगकर्ता',
        caregiver: 'अभिभावक',
        both: 'दोनों'
      };
      return translations[method] || method;
    }
    return method === 'chatbot' ? 'User via Chatbot' : method === 'caregiver' ? 'Caregiver' : 'Both';
  };

  const translations = {
    en: {
      title: 'Alert History',
      tabs: {
        alerts: 'Alerts',
        missed: 'Missed Items'
      },
      filters: {
        type: 'Alert Type',
        status: 'Status',
        dateRange: 'Date Range'
      },
      columns: {
        dateTime: 'Date & Time',
        type: 'Type',
        alert: 'Alert',
        deliveredTo: 'Delivered To',
        status: 'Status',
        actions: 'Actions'
      },
      types: {
        all: 'All Types',
        meal: 'Meal',
        medicine: 'Medicine',
        appointment: 'Appointment'
      },
      statuses: {
        all: 'All Statuses',
        pending: 'Pending',
        acknowledged: 'Acknowledged',
        ignored: 'Ignored',
        escalated: 'Escalated'
      },
      actions: {
        acknowledge: 'Acknowledge',
        ignore: 'Ignore',
        escalate: 'Escalate'
      },
      noAlerts: 'No alerts found',
      noMissedItems: 'No missed items found'
    },
    hi: {
      title: 'अलर्ट इतिहास',
      tabs: {
        alerts: 'अलर्ट',
        missed: 'छूटे हुए आइटम'
      },
      filters: {
        type: 'अलर्ट प्रकार',
        status: 'स्थिति',
        dateRange: 'दिनांक सीमा'
      },
      columns: {
        dateTime: 'दिनांक और समय',
        type: 'प्रकार',
        alert: 'अलर्ट',
        deliveredTo: 'डिलीवर किया गया',
        status: 'स्थिति',
        actions: 'कार्रवाई'
      },
      types: {
        all: 'सभी प्रकार',
        meal: 'भोजन',
        medicine: 'दवा',
        appointment: 'अपॉइंटमेंट'
      },
      statuses: {
        all: 'सभी स्थितियाँ',
        pending: 'लंबित',
        acknowledged: 'स्वीकृत',
        ignored: 'अनदेखा',
        escalated: 'एस्केलेटेड'
      },
      actions: {
        acknowledge: 'स्वीकार करें',
        ignore: 'अनदेखा करें',
        escalate: 'एस्केलेट करें'
      },
      noAlerts: 'कोई अलर्ट नहीं मिला',
      noMissedItems: 'कोई छूटा हुआ आइटम नहीं मिला'
    }
  };

  const t = translations[userLanguage];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      padding: '20px',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
        padding: '30px',
        borderRadius: '20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        marginBottom: '30px'
      }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '10px'
        }}>
          🔔 {t.title}
        </h1>
        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
          {userLanguage === 'en' 
            ? 'Complete log of all notifications and alerts'
            : 'सभी सूचनाओं और अलर्ट का पूरा लॉग'}
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        background: 'white',
        padding: '8px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <button
          onClick={() => setActiveTab('alerts')}
          style={{
            flex: 1,
            padding: '12px 20px',
            border: 'none',
            borderRadius: '8px',
            background: activeTab === 'alerts' 
              ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' 
              : 'transparent',
            color: activeTab === 'alerts' ? 'white' : '#6b7280',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          {t.tabs.alerts}
        </button>
        <button
          onClick={() => setActiveTab('missed')}
          style={{
            flex: 1,
            padding: '12px 20px',
            border: 'none',
            borderRadius: '8px',
            background: activeTab === 'missed' 
              ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' 
              : 'transparent',
            color: activeTab === 'missed' ? 'white' : '#6b7280',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          {t.tabs.missed}
        </button>
      </div>

      {/* Filters */}
      {activeTab === 'alerts' && (
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          gap: '15px',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
              {t.filters.type}
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            >
              <option value="all">{t.types.all}</option>
              <option value="meal">{t.types.meal}</option>
              <option value="medicine">{t.types.medicine}</option>
              <option value="appointment">{t.types.appointment}</option>
            </select>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
              {t.filters.status}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            >
              <option value="all">{t.statuses.all}</option>
              <option value="pending">{t.statuses.pending}</option>
              <option value="acknowledged">{t.statuses.acknowledged}</option>
              <option value="ignored">{t.statuses.ignored}</option>
              <option value="escalated">{t.statuses.escalated}</option>
            </select>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
              {t.filters.dateRange}
            </label>
            <input
              type="date"
              value={filter.startDate ? format(filter.startDate, 'yyyy-MM-dd') : ''}
              onChange={(e) => setFilter({ ...filter, startDate: new Date(e.target.value) })}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>
        </div>
      )}

      {/* Alerts Table */}
      {activeTab === 'alerts' && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white' }}>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.dateTime}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.type}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.alert}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.deliveredTo}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.status}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.actions}</th>
                </tr>
              </thead>
              <tbody>
                {alerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
                      {t.noAlerts}
                    </td>
                  </tr>
                ) : (
                  alerts.map((alert) => (
                    <tr key={alert.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '15px', color: '#374151' }}>
                        <div>{format(alert.timestamp, 'MMM dd, yyyy')}</div>
                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                          {format(alert.timestamp, 'hh:mm a')}
                        </div>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '20px' }}>{getTypeIcon(alert.type)}</span>
                          <span style={{ textTransform: 'capitalize', color: '#374151' }}>
                            {t.types[alert.type]}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '15px', color: '#374151' }}>
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>{alert.title}</div>
                        <div style={{ fontSize: '14px', color: '#6b7280' }}>{alert.message}</div>
                      </td>
                      <td style={{ padding: '15px', color: '#374151' }}>
                        {getDeliveryMethodText(alert.deliveryMethod)}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span
                          style={{
                            ...getStatusBadgeStyle(alert.status),
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            display: 'inline-block'
                          }}
                        >
                          {t.statuses[alert.status]}
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        {alert.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => handleAcknowledge(alert.id)}
                              style={{
                                padding: '6px 12px',
                                background: '#10b981',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}
                            >
                              {t.actions.acknowledge}
                            </button>
                            <button
                              onClick={() => handleIgnore(alert.id)}
                              style={{
                                padding: '6px 12px',
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}
                            >
                              {t.actions.ignore}
                            </button>
                            <button
                              onClick={() => handleEscalate(alert.id)}
                              style={{
                                padding: '6px 12px',
                                background: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}
                            >
                              {t.actions.escalate}
                            </button>
                          </div>
                        )}
                        {alert.status !== 'pending' && (
                          <span style={{ color: '#9ca3af', fontSize: '12px' }}>
                            {alert.status === 'acknowledged' && alert.acknowledgedAt
                              ? format(alert.acknowledgedAt, 'MMM dd, hh:mm a')
                              : alert.status === 'escalated' && alert.escalatedAt
                              ? format(alert.escalatedAt, 'MMM dd, hh:mm a')
                              : '—'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Missed Items Table */}
      {activeTab === 'missed' && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white' }}>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.dateTime}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>{t.columns.type}</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Name</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Scheduled Time</th>
                  <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {missedItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
                      {t.noMissedItems}
                    </td>
                  </tr>
                ) : (
                  missedItems.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '15px', color: '#374151' }}>
                        <div>{format(item.missedAt, 'MMM dd, yyyy')}</div>
                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                          {format(item.missedAt, 'hh:mm a')}
                        </div>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '20px' }}>
                            {item.type === 'medicine' ? '💊' : '🍽️'}
                          </span>
                          <span style={{ textTransform: 'capitalize', color: '#374151' }}>
                            {item.type === 'medicine' ? t.types.medicine : t.types.meal}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '15px', color: '#374151', fontWeight: '600' }}>
                        {item.name}
                        {item.metadata?.dosage && (
                          <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>
                            {item.metadata.dosage}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '15px', color: '#374151' }}>
                        <div>{format(item.scheduledTime, 'MMM dd, yyyy')}</div>
                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                          {format(item.scheduledTime, 'hh:mm a')}
                        </div>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span
                          style={{
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            display: 'inline-block',
                            background: '#fee2e2',
                            color: '#991b1b',
                            border: '1px solid #ef4444'
                          }}
                        >
                          {item.status === 'missed' ? 'Missed' : item.status === 'late_taken' ? 'Late Taken' : 'Rescheduled'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertHistory;

