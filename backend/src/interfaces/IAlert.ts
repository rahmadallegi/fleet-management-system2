export interface IAlert {
  _id?: string;
  title: string;
  description: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'acknowledged' | 'resolved' | 'dismissed';
  vehicle?: string;
  driver?: string;
  trip?: string;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
  acknowledgment?: {
    acknowledged: boolean;
    acknowledgedBy?: string;
    acknowledgedAt?: Date;
    note?: string;
  };
  resolution?: {
    resolved: boolean;
    resolvedBy?: string;
    resolvedAt?: Date;
    action?: string;
    note?: string;
  };
}

export interface IAlertQuery {
  page?: number;
  limit?: number;
  sort?: 'asc' | 'desc';
  sortBy?: string;
  status?: string;
  severity?: string;
  type?: string;
  vehicle?: string;
  driver?: string;
  acknowledged?: boolean;
  startDate?: Date;
  endDate?: Date;
}

export interface IAlertStats {
  totalAlerts: number;
  activeAlerts: number;
  acknowledgedAlerts: number;
  resolvedAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  mediumAlerts: number;
  lowAlerts: number;
  avgTimeToAcknowledgment: number;
  avgTimeToResolution: number;
}
