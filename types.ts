
export enum Protocol {
  TCP = 'TCP',
  UDP = 'UDP',
  ICMP = 'ICMP',
  HTTP = 'HTTP',
  DNS = 'DNS',
  TLS = 'TLS',
  UNKNOWN = 'UNKNOWN'
}

export interface Packet {
  id: string;
  timestamp: number;
  sourceIp: string;
  destIp: string;
  sourcePort: number;
  destPort: number;
  protocol: Protocol;
  length: number;
  payload: string;
  flags: string[];
  anomalyScore: number;
  info: string;
}

export interface FlowStats {
  totalPackets: number;
  totalBytes: number;
  protocolCounts: Record<Protocol, number>;
  bandwidthHistory: { time: number; bytes: number }[];
}

export interface Alert {
  id: string;
  timestamp: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  sourceIp?: string;
}

export interface AnomalyReport {
  score: number;
  findings: string[];
  recommendations: string[];
}
