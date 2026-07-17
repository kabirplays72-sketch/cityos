export interface ServiceProvider {
  id: string;
  name: string;
  type: 'electricity' | 'water' | 'gas' | 'internet';
  balance: number;
  consumed: number;
  unit: string;
  ratePerUnit: number;
}

export interface CivicComplaint {
  id: string;
  category: string;
  address: string;
  dateTime: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Submitted' | 'Processing' | 'Dispatched' | 'Resolved' | 'Email Sent';
  description: string;
}

export interface IoTDeviceState {
  id: string;
  name: string;
  status: 'active' | 'warning' | 'offline';
  value: number;
  unit: string;
  lastUpdated: string;
}

export interface ComplaintData {
  id: string;
  citizenName: string;
  mobile: string;
  email: string;
  dateTime: string;
  gpsCoordinates: {
    lat: number;
    lng: number;
  };
  gpsAddress: string;
  category: string;
  priority: string;
  department: string;
  subjectLine: string;
  aiDescription: string;
  safetyAdvice: string;
  status: 'Submitted' | 'Email Sent' | 'Resolved';
  referenceNumber?: string;
  emailSentDate?: string;
  recipientEmail?: string;
}
