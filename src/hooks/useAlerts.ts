// Alert Hook
import { useState, useEffect, useCallback } from 'react';
import { alertService } from '../services/alertService';
import { Alert, MissedItem, AlertHistoryFilter } from '../types/alertTypes';

export const useAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [missedItems, setMissedItems] = useState<MissedItem[]>([]);
  const [pendingAlerts, setPendingAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = alertService.subscribe((data) => {
      setAlerts(data.alerts);
      setMissedItems(data.missedItems);
      setPendingAlerts(alertService.getPendingAlerts());
    });

    return unsubscribe;
  }, []);

  const createMealAlert = useCallback((
    mealName: string,
    mealId: string,
    scheduledTime: Date,
    deliveryMethod: 'chatbot' | 'caregiver' | 'both' = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'medium'
  ) => {
    return alertService.createMealAlert(mealName, mealId, scheduledTime, deliveryMethod, priority);
  }, []);

  const createMedicationAlert = useCallback((
    medicationName: string,
    medicationId: string,
    dosage: string,
    scheduledTime: Date,
    deliveryMethod: 'chatbot' | 'caregiver' | 'both' = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'high'
  ) => {
    return alertService.createMedicationAlert(
      medicationName,
      medicationId,
      dosage,
      scheduledTime,
      deliveryMethod,
      priority
    );
  }, []);

  const createAppointmentAlert = useCallback((
    appointmentTitle: string,
    appointmentId: string,
    scheduledTime: Date,
    deliveryMethod: 'chatbot' | 'caregiver' | 'both' = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'high'
  ) => {
    return alertService.createAppointmentAlert(
      appointmentTitle,
      appointmentId,
      scheduledTime,
      deliveryMethod,
      priority
    );
  }, []);

  const acknowledgeAlert = useCallback((alertId: string, acknowledgedBy: string = 'user') => {
    return alertService.acknowledgeAlert(alertId, acknowledgedBy);
  }, []);

  const ignoreAlert = useCallback((alertId: string) => {
    return alertService.ignoreAlert(alertId);
  }, []);

  const escalateAlert = useCallback((alertId: string, escalatedTo: string) => {
    return alertService.escalateAlert(alertId, escalatedTo);
  }, []);

  const getAlerts = useCallback((filter?: AlertHistoryFilter) => {
    return alertService.getAlerts(filter);
  }, []);

  const getMissedItems = useCallback((startDate?: Date, endDate?: Date) => {
    return alertService.getMissedItems(startDate, endDate);
  }, []);

  const recordMissedMedication = useCallback((
    medicationName: string,
    medicationId: string,
    scheduledTime: Date,
    dosage?: string,
    frequency?: string
  ) => {
    return alertService.recordMissedMedication(medicationName, medicationId, scheduledTime, dosage, frequency);
  }, []);

  const recordMissedMeal = useCallback((
    mealName: string,
    mealId: string,
    scheduledTime: Date
  ) => {
    return alertService.recordMissedMeal(mealName, mealId, scheduledTime);
  }, []);

  return {
    alerts,
    missedItems,
    pendingAlerts,
    isLoading,
    createMealAlert,
    createMedicationAlert,
    createAppointmentAlert,
    acknowledgeAlert,
    ignoreAlert,
    escalateAlert,
    getAlerts,
    getMissedItems,
    recordMissedMedication,
    recordMissedMeal
  };
};

