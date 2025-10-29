// Alert Types and Interfaces
export type AlertType = 'meal' | 'medicine' | 'appointment';

export type AlertStatus = 'pending' | 'acknowledged' | 'ignored' | 'escalated';

export type AlertDeliveryMethod = 'chatbot' | 'caregiver' | 'both';

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  timestamp: Date;
  scheduledTime?: Date; // For reminder alerts
  deliveryMethod: AlertDeliveryMethod;
  status: AlertStatus;
  acknowledgedAt?: Date;
  acknowledgedBy?: string; // User or caregiver ID
  escalatedAt?: Date;
  escalatedTo?: string; // Caregiver ID if escalated
  relatedItemId?: string; // ID of medication/meal/appointment
  priority: 'low' | 'medium' | 'high' | 'critical';
  metadata?: {
    medicationName?: string;
    mealName?: string;
    appointmentTitle?: string;
    dosage?: string;
    timing?: string;
    [key: string]: any;
  };
}

export interface MissedItem {
  id: string;
  type: 'medicine' | 'meal';
  name: string;
  scheduledTime: Date;
  missedAt: Date;
  itemId: string;
  attempts: number; // Number of reminder attempts
  status: 'missed' | 'late_taken' | 'rescheduled';
  metadata?: {
    dosage?: string;
    frequency?: string;
    [key: string]: any;
  };
}

export interface AlertHistoryFilter {
  startDate?: Date;
  endDate?: Date;
  type?: AlertType;
  status?: AlertStatus;
  deliveryMethod?: AlertDeliveryMethod;
}

