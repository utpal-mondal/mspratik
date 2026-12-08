export interface ClientRateChartOption {
  id: number;
  name: string;
}

export interface ClientRateChartLookups {
  clients: ClientRateChartOption[];
  products: ClientRateChartOption[];
  loading_points: ClientRateChartOption[];
  unloading_points: ClientRateChartOption[];
}

export interface ClientRateChartInput {
  from_date: string;
  to_date: string;
  client_id: number;
  product_id: number;
  loading_point_id: number;
  unloading_point_id: number;
  client_price: string;
}

export interface ClientRateChartRecord extends Omit<ClientRateChartInput, "client_price"> {
  id: number;
  company_id?: number;
  client_price: number | string;
  client: { id: number; client_name: string };
  product: { id: number; name: string };
  loading_point: { id: number; name: string };
  unloading_point: { id: number; name: string };
  created_at?: string;
  updated_at?: string;
}

export interface ClientRateChartListResponse {
  status: string;
  data: ClientRateChartRecord[];
  meta: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
}

export interface ClientRateChartResponse {
  status: string;
  data: ClientRateChartRecord;
}

export interface ClientRateChartLookupsResponse {
  status: string;
  data: ClientRateChartLookups;
}
