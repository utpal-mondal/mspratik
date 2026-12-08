export interface BrokerRateChartOption {
  id: number;
  name: string;
}

export interface BrokerRateChartLookups {
  clients: BrokerRateChartOption[];
  products: BrokerRateChartOption[];
  loading_points: BrokerRateChartOption[];
  unloading_points: BrokerRateChartOption[];
}

export interface BrokerRateChartInput {
  date: string;
  client_id: number;
  product_id: number;
  loading_point_id: number;
  unloading_point_id: number;
  broker_price: string;
}

export interface BrokerRateChartRecord extends Omit<BrokerRateChartInput, "broker_price"> {
  id: number;
  company_id?: number;
  broker_price: number | string;
  client: { id: number; client_name: string };
  product: { id: number; name: string };
  loading_point: { id: number; name: string };
  unloading_point: { id: number; name: string };
  created_at?: string;
  updated_at?: string;
}

export interface BrokerRateChartListResponse {
  status: string;
  data: BrokerRateChartRecord[];
  meta: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
}

export interface BrokerRateChartResponse {
  status: string;
  data: BrokerRateChartRecord;
}

export interface BrokerRateChartLookupsResponse {
  status: string;
  data: BrokerRateChartLookups;
}
