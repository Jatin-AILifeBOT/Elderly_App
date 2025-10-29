// Alert Service for managing alerts and reminders
import { Alert, MissedItem, AlertType, AlertStatus, AlertHistoryFilter, AlertDeliveryMethod } from '../types/alertTypes';

const STORAGE_KEY_ALERTS = 'healthAlerts';
const STORAGE_KEY_MISSED_ITEMS = 'missedItems';

export class AlertService {
  private static instance: AlertService;
  private alerts: Alert[] = [];
  private missedItems: MissedItem[] = [];
  private listeners: ((data: any) => void)[] = [];

  private constructor() {
    this.loadData();
  }

  public static getInstance(): AlertService {
    if (!AlertService.instance) {
      AlertService.instance = new AlertService();
    }
    return AlertService.instance;
  }

  private loadData() {
    try {
      const savedAlerts = localStorage.getItem(STORAGE_KEY_ALERTS);
      const savedMissedItems = localStorage.getItem(STORAGE_KEY_MISSED_ITEMS);

      this.alerts = savedAlerts
        ? JSON.parse(savedAlerts).map((alert: any) => ({
            ...alert,
            timestamp: new Date(alert.timestamp),
            scheduledTime: alert.scheduledTime ? new Date(alert.scheduledTime) : undefined,
            acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined,
            escalatedAt: alert.escalatedAt ? new Date(alert.escalatedAt) : undefined
          }))
        : [];

      this.missedItems = savedMissedItems
        ? JSON.parse(savedMissedItems).map((item: any) => ({
            ...item,
            scheduledTime: new Date(item.scheduledTime),
            missedAt: new Date(item.missedAt)
          }))
        : [];
    } catch (error) {
      console.error('Error loading alert data:', error);
      this.alerts = [];
      this.missedItems = [];
    }
  }

  private saveData() {
    try {
      localStorage.setItem(STORAGE_KEY_ALERTS, JSON.stringify(this.alerts));
      localStorage.setItem(STORAGE_KEY_MISSED_ITEMS, JSON.stringify(this.missedItems));
    } catch (error) {
      console.error('Error saving alert data:', error);
    }
  }

  // Create a new alert
  public createAlert(
    type: AlertType,
    title: string,
    message: string,
    deliveryMethod: AlertDeliveryMethod = 'chatbot',
    relatedItemId?: string,
    scheduledTime?: Date,
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium',
    metadata?: any
  ): Alert {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      timestamp: new Date(),
      scheduledTime,
      deliveryMethod,
      status: 'pending',
      relatedItemId,
      priority,
      metadata
    };

    this.alerts.push(alert);
    this.saveData();
    this.notifyListeners();
    return alert;
  }

  // Create meal reminder alert
  public createMealAlert(
    mealName: string,
    mealId: string,
    scheduledTime: Date,
    deliveryMethod: AlertDeliveryMethod = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Alert {
    const message = `It's time for your meal: ${mealName}`;
    return this.createAlert(
      'meal',
      `Meal Reminder: ${mealName}`,
      message,
      deliveryMethod,
      mealId,
      scheduledTime,
      priority,
      { mealName, timing: scheduledTime.toLocaleTimeString() }
    );
  }

  // Create medication reminder alert
  public createMedicationAlert(
    medicationName: string,
    medicationId: string,
    dosage: string,
    scheduledTime: Date,
    deliveryMethod: AlertDeliveryMethod = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'high'
  ): Alert {
    const message = `Time to take ${medicationName} - ${dosage}`;
    return this.createAlert(
      'medicine',
      `Medication Reminder: ${medicationName}`,
      message,
      deliveryMethod,
      medicationId,
      scheduledTime,
      priority,
      { medicationName, dosage, timing: scheduledTime.toLocaleTimeString() }
    );
  }

  // Create appointment reminder alert
  public createAppointmentAlert(
    appointmentTitle: string,
    appointmentId: string,
    scheduledTime: Date,
    deliveryMethod: AlertDeliveryMethod = 'chatbot',
    priority: 'low' | 'medium' | 'high' = 'high'
  ): Alert {
    const message = `You have an appointment: ${appointmentTitle}`;
    return this.createAlert(
      'appointment',
      `Appointment Reminder: ${appointmentTitle}`,
      message,
      deliveryMethod,
      appointmentId,
      scheduledTime,
      priority,
      { appointmentTitle, timing: scheduledTime.toLocaleTimeString() }
    );
  }

  // Record missed medication
  public recordMissedMedication(
    medicationName: string,
    medicationId: string,
    scheduledTime: Date,
    dosage?: string,
    frequency?: string
  ): MissedItem {
    const missedItem: MissedItem = {
      id: `missed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'medicine',
      name: medicationName,
      scheduledTime,
      missedAt: new Date(),
      itemId: medicationId,
      attempts: 1,
      status: 'missed',
      metadata: { dosage, frequency }
    };

    this.missedItems.push(missedItem);
    this.saveData();
    this.notifyListeners();
    return missedItem;
  }

  // Record missed meal
  public recordMissedMeal(
    mealName: string,
    mealId: string,
    scheduledTime: Date
  ): MissedItem {
    const missedItem: MissedItem = {
      id: `missed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'meal',
      name: mealName,
      scheduledTime,
      missedAt: new Date(),
      itemId: mealId,
      attempts: 1,
      status: 'missed'
    };

    this.missedItems.push(missedItem);
    this.saveData();
    this.notifyListeners();
    return missedItem;
  }

  // Acknowledge alert
  public acknowledgeAlert(alertId: string, acknowledgedBy: string = 'user'): Alert | null {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert && alert.status === 'pending') {
      alert.status = 'acknowledged';
      alert.acknowledgedAt = new Date();
      alert.acknowledgedBy = acknowledgedBy;
      this.saveData();
      this.notifyListeners();
      return alert;
    }
    return null;
  }

  // Ignore alert
  public ignoreAlert(alertId: string): Alert | null {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert && alert.status === 'pending') {
      alert.status = 'ignored';
      this.saveData();
      this.notifyListeners();
      return alert;
    }
    return null;
  }

  // Escalate alert
  public escalateAlert(alertId: string, escalatedTo: string): Alert | null {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = 'escalated';
      alert.escalatedAt = new Date();
      alert.escalatedTo = escalatedTo;
      this.saveData();
      this.notifyListeners();
      return alert;
    }
    return null;
  }

  // Get alerts with filters
  public getAlerts(filter?: AlertHistoryFilter): Alert[] {
    let filtered = [...this.alerts];

    if (filter) {
      if (filter.startDate) {
        filtered = filtered.filter(a => a.timestamp >= filter.startDate!);
      }
      if (filter.endDate) {
        filtered = filtered.filter(a => a.timestamp <= filter.endDate!);
      }
      if (filter.type) {
        filtered = filtered.filter(a => a.type === filter.type);
      }
      if (filter.status) {
        filtered = filtered.filter(a => a.status === filter.status);
      }
      if (filter.deliveryMethod) {
        filtered = filtered.filter(a => a.deliveryMethod === filter.deliveryMethod || a.deliveryMethod === 'both');
      }
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // Get missed items
  public getMissedItems(startDate?: Date, endDate?: Date): MissedItem[] {
    let filtered = [...this.missedItems];

    if (startDate) {
      filtered = filtered.filter(item => item.scheduledTime >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter(item => item.scheduledTime <= endDate);
    }

    return filtered.sort((a, b) => b.missedAt.getTime() - a.missedAt.getTime());
  }

  // Get pending alerts
  public getPendingAlerts(): Alert[] {
    return this.alerts.filter(a => a.status === 'pending').sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  // Subscribe to changes
  public subscribe(listener: (data: any) => void): () => void {
    this.listeners.push(listener);
    listener({ alerts: this.alerts, missedItems: this.missedItems });

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener =>
      listener({ alerts: this.alerts, missedItems: this.missedItems })
    );
  }
}

export const alertService = AlertService.getInstance();

