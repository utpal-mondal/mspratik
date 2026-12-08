import axios, { type AxiosInstance } from 'axios';
import type { RoutePayload } from '@/types/route-entry/types';
import type {
    BrokerRateChartInput,
    BrokerRateChartListResponse,
    BrokerRateChartLookupsResponse,
    BrokerRateChartResponse,
} from '@/types/broker-rate-chart/types';
import type {
    ClientRateChartInput,
    ClientRateChartListResponse,
    ClientRateChartLookupsResponse,
    ClientRateChartResponse,
} from '@/types/client-rate-chart/types';

export interface ConsignorRecord {
    id: number;
    name: string;
    address?: string;
    email?: string;
    phone_number?: string;
    created_at: string;
    updated_at: string;
}

export interface ConsignorPayload {
    name: string;
    address: string;
    email: string;
    phone_number: string;
}

export interface FirmPayload {
    name: string;
    address_1: string;
    address_2: string;
    pan_no: string;
    gstn_no: string;
    cash_in_hand: number | null;
    short_form: string;
    tan_no: string;
    starting_session: string;
}

export interface FirmRecord {
    id: number;
    name: string;
    address_1?: string;
    address_2?: string;
    pan_no: string;
    gstn_no: string;
    cash_in_hand?: number | null;
    short_form?: string;
    tan_no: string;
    starting_session?: string;
    created_at: string;
    updated_at: string;
}

class ApiService {
    public api: AxiosInstance;

    constructor() {
        this.api = axios.create({
            baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
            headers: {
                'Content-Type': 'application/json',
            },
            withCredentials: true,
        });

        this.api.interceptors.request.use(
            (config) => {
                if (typeof window !== 'undefined') {
                    const token = localStorage.getItem('token');
                    if (token) {
                        config.headers['Authorization'] = `Bearer ${token}`;
                    }
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        this.api.interceptors.response.use(
            (response) => response,
            (error) => {
                // Handle network errors gracefully
                if (!error.response) {
                    // Network error - backend is down
                    console.log('Network error: Backend is currently unavailable');
                    // Don't redirect to login on network errors, just reject with a custom error
                    return Promise.reject({
                        ...error,
                        message: 'Network Error',
                        code: 'NETWORK_ERROR',
                        isNetworkError: true
                    });
                }
                
                if (error.response?.status === 401 && typeof window !== 'undefined') {
                    // Login/register 401s are credential errors, not expired sessions
                    const requestUrl: string = error.config?.url || '';
                    const isAuthRequest = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
                    const token = localStorage.getItem('token');
                    if (token && !isAuthRequest) {
                        localStorage.removeItem('token');
                        window.location.href = '/login?session=expired';
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    
    // Auth methods
    login = (data: { username: string; password: string }) => this.api.post('/auth/login', data);
    register = (data: any) => this.api.post('/auth/register', data);
    logout = () => this.api.post('/auth/logout');
    getCurrentUser = () => this.api.get('/auth/me');

    // Dashboard methods
    getDashboardData = () => this.api.get('/dashboard');
    getOrderStatus = (startDate?: string, endDate?: string) => this.api.post('/dashboard/order/status', { start_date: startDate, end_date: endDate });
    getRevenueData = () => this.api.get('/dashboard/revenue');

    // Webshops methods
    getWebshops = (page = 1, perPage = 25) => this.api.get('/webshops', { params: { page, per_page: perPage } });
    getProcessingStatus = (webshopId: number) => this.api.get(`/webshops/processing/status`, { params: { webshpid: webshopId } });
    runWebshop = (webshopId: number) => this.api.post(`/webshops/${webshopId}/run`);
    getWebshopTypes = () => this.api.get('/webshop-types');
    getImportOrders = (params: { webshopId?: number; page?: number; status?: string | null; query?: string } = {}) => {
        const { webshopId, page = 1, status, query } = params;
        const url = webshopId ? `/webshops/${webshopId}/import-orders` : '/webshops/import-orders';
        return this.api.get(url, { params: { page, status, query, per_page: 25 } });
    };
    getImportOrder = (orderId: number) => this.api.get(`/orders/${orderId}`);
    deleteImportOrder = (orderId: number) => this.api.delete(`/orders/${orderId}`);

    // Settings methods
    getCompanyDetails = () => this.api.get('/settings/company-details');
    updateCompanyDetails = (data: any) => this.api.put('/settings/company-details', data);
    getAllCompanies = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/companies/get-all-company', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    createCompany = (data: any) => this.api.post('/companies/create-company', data);
    getCompany = (companyId: number) => this.api.get(`/companies/${companyId}/get-company-details`);
    updateCompany = (companyId: number, data: any) => this.api.put(`/companies/${companyId}/update-company`, data);
    deleteCompany = (companyId: number) => this.api.delete(`/companies/${companyId}/delete-company`);
    getMySubscription = () => this.api.get('/subscription');
    getAvailableSubscriptions = () => this.api.get('/subscription/choose');
    upgradeSubscription = (subscriptionId: number) => this.api.post(`/subscription/upgrade/${subscriptionId}`);

    // Orders methods
    getOrders = (params: { webshopId?: number; page?: number; status?: string | null; query?: string } = {}) => {
        const { webshopId, page = 1, status, query } = params;
        const url = webshopId ? `/webshops/${webshopId}/orders` : '/orders';
        return this.api.get(url, { params: { page, status, query, per_page: 25 } });
    };
    getOrder = (orderId: number) => this.api.get(`/orders/${orderId}`);
    deleteOrder = (orderId: number) => this.api.delete(`/orders/${orderId}`);
    getOrderStatusCounts = () => this.api.get('/orders/status-counts');
    retryOrderImport = (orderId: number) => this.api.post(`/orders/${orderId}/retry`);

    // Vehicle methods
    getAllVehicles = (params: { page?: number; limit?: number; query?: string; vehicle_type?: string } = {}) =>
        this.api.get('/vehicles/get-all-vehicle', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query, vehicle_type: params.vehicle_type } });
    getVehicle = (vehicleId: number) => this.api.get(`/vehicles/${vehicleId}/get-vehicle-details`);
    createVehicle = (data: FormData) =>
        this.api.post('/vehicles/create-vahicle', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    updateVehicle = (vehicleId: number, data: FormData) =>
        this.api.put(`/vehicles/${vehicleId}/update-vehicle`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    deleteVehicle = (vehicleId: number) => this.api.delete(`/vehicles/${vehicleId}/delete-vehicle`);
    uploadVehicleDocuments = (vehicleId: number, data: FormData) =>
        this.api.post(`/vehicles/${vehicleId}/upload-document`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    getVehicleDocuments = (vehicleId: number) => this.api.get(`/vehicles/${vehicleId}/documents`);
    deleteVehicleDocument = (vehicleId: number, docId: number) =>
        this.api.delete(`/vehicles/${vehicleId}/documents/${docId}/delete-document`);

    // Driver methods
    getAllDrivers = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/drivers/get-all-driver', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getDriver = (driverId: number) => this.api.get(`/drivers/${driverId}/get-driver-details`);
    createDriver = (data: FormData) =>
        this.api.post('/drivers/create-driver', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    updateDriver = (driverId: number, data: FormData) =>
        this.api.put(`/drivers/${driverId}/update-driver`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    deleteDriver = (driverId: number) => this.api.delete(`/drivers/${driverId}/delete-driver`);
    getDriverDocuments = (driverId: number) => this.api.get(`/drivers/${driverId}/documents`);
    uploadDriverDocument = (driverId: number, data: FormData) =>
        this.api.post(`/drivers/${driverId}/documents`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    deleteDriverDocument = (driverId: number, documentId: number) =>
        this.api.delete(`/drivers/${driverId}/documents/${documentId}/delete-document`);

    // Broker methods
    getAllBrokers = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/brokers/get-all-broker', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getBroker = (brokerId: number) => this.api.get(`/brokers/${brokerId}/get-broker-details`);
    createBroker = (data: any) => this.api.post('/brokers/create-broker', data);
    updateBroker = (brokerId: number, data: any) => this.api.put(`/brokers/${brokerId}/update-broker`, data);
    deleteBroker = (brokerId: number) => this.api.delete(`/brokers/${brokerId}/delete-broker`);

    // Broker rate chart methods
    getBrokerRateChartLookups = () =>
        this.api.get<BrokerRateChartLookupsResponse>('/broker-rate-charts/lookups');
    getAllBrokerRateCharts = (params: {
        page?: number;
        limit?: number;
        query?: string;
        start_date?: string;
        end_date?: string;
    } = {}) =>
        this.api.get<BrokerRateChartListResponse>('/broker-rate-charts', {
            params: {
                page: params.page ?? 1,
                limit: params.limit ?? 10,
                query: params.query,
                start_date: params.start_date,
                end_date: params.end_date,
            },
        });
    getBrokerRateChart = (rateChartId: number) =>
        this.api.get<BrokerRateChartResponse>(`/broker-rate-charts/${rateChartId}`);
    createBrokerRateChart = (data: BrokerRateChartInput) =>
        this.api.post<BrokerRateChartResponse>('/broker-rate-charts', data);
    updateBrokerRateChart = (rateChartId: number, data: BrokerRateChartInput) =>
        this.api.put<BrokerRateChartResponse>(`/broker-rate-charts/${rateChartId}`, data);
    deleteBrokerRateChart = (rateChartId: number) =>
        this.api.delete(`/broker-rate-charts/${rateChartId}`);

    // Client rate chart methods
    getClientRateChartLookups = () =>
        this.api.get<ClientRateChartLookupsResponse>('/client-rate-charts/lookups');
    getAllClientRateCharts = (params: {
        page?: number;
        limit?: number;
        query?: string;
        start_date?: string;
        end_date?: string;
    } = {}) =>
        this.api.get<ClientRateChartListResponse>('/client-rate-charts', {
            params: {
                page: params.page ?? 1,
                limit: params.limit ?? 10,
                query: params.query,
                start_date: params.start_date,
                end_date: params.end_date,
            },
        });
    getClientRateChart = (rateChartId: number) =>
        this.api.get<ClientRateChartResponse>(`/client-rate-charts/${rateChartId}`);
    createClientRateChart = (data: ClientRateChartInput) =>
        this.api.post<ClientRateChartResponse>('/client-rate-charts', data);
    updateClientRateChart = (rateChartId: number, data: ClientRateChartInput) =>
        this.api.put<ClientRateChartResponse>(`/client-rate-charts/${rateChartId}`, data);
    deleteClientRateChart = (rateChartId: number) =>
        this.api.delete(`/client-rate-charts/${rateChartId}`);

    // Consignor methods
    getAllConsignors = (query = '') =>
        this.api.get('/consignors', { params: query.trim() ? { query: query.trim() } : undefined });
    getConsignor = (consignorId: number) => this.api.get(`/consignors/${consignorId}`);
    createConsignor = (data: ConsignorPayload) => this.api.post('/consignors', data);
    updateConsignor = (consignorId: number, data: ConsignorPayload) =>
        this.api.put(`/consignors/${consignorId}`, data);
    deleteConsignor = (consignorId: number) => this.api.delete(`/consignors/${consignorId}`);

    // Firm methods
    getAllFirms = (query = '') =>
        this.api.get('/firms', { params: query.trim() ? { query: query.trim() } : undefined });
    getFirm = (firmId: number) => this.api.get(`/firms/${firmId}`);
    createFirm = (data: FirmPayload) => this.api.post('/firms', data);
    updateFirm = (firmId: number, data: FirmPayload) => this.api.put(`/firms/${firmId}`, data);
    deleteFirm = (firmId: number) => this.api.delete(`/firms/${firmId}`);

    // Client methods
    getAllClients = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/clients/get-all-client', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getClient = (clientId: number) => this.api.get(`/clients/${clientId}/get-client-details`);
    createClient = (data: any) => this.api.post('/clients/create-client', data);
    updateClient = (clientId: number, data: any) => this.api.put(`/clients/${clientId}/update-client`, data);
    deleteClient = (clientId: number) => this.api.delete(`/clients/${clientId}/delete-client`);

    // Cargo methods
    getAllCargos = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/cargos/get-all-cargo', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    createCargo = (data: { cargo_name: string; status?: string }) => this.api.post('/cargos/create-cargo', data);
    updateCargoStatus = (cargoId: number, data: { status: string }) =>
        this.api.put(`/cargos/${cargoId}/update-cargo-status`, data);

    // Route methods
    getAllRoutes = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/routes/get-all-route', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getRoute = (routeId: number) => this.api.get(`/routes/${routeId}/get-route-details`);
    createRoute = (data: RoutePayload) => this.api.post('/routes/create-route', data);
    updateRoute = (routeId: number, data: RoutePayload) => this.api.put(`/routes/${routeId}/update-route`, data);
    deleteRoute = (routeId: number) => this.api.delete(`/routes/${routeId}/delete-route`);

    // Pump methods
    getAllPumps = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/pumps/get-all-pump', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getPump = (pumpId: number) => this.api.get(`/pumps/${pumpId}/get-pump-details`);
    createPump = (data: any) => this.api.post('/pumps/create-pump', data);
    updatePump = (pumpId: number, data: any) => this.api.put(`/pumps/${pumpId}/update-pump`, data);
    deletePump = (pumpId: number) => this.api.delete(`/pumps/${pumpId}/delete-pump`);

    // Bank methods
    getAllBanks = () => this.api.get('/banks/get-all-bank');

    // Vessal methods
    getAllVessals = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/vessals/get-all-vessal', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getVessal = (vessalId: number) => this.api.get(`/vessals/${vessalId}/get-vessal-details`);
    createVessal = (data: { name: string; price: string }) => this.api.post('/vessals/create-vessal', data);
    updateVessal = (vessalId: number, data: { name: string; price: string }) =>
        this.api.put(`/vessals/${vessalId}/update-vessal`, data);
    deleteVessal = (vessalId: number) => this.api.delete(`/vessals/${vessalId}/delete-vessal`);

    // Product methods
    getAllProducts = (params: { page?: number; limit?: number; query?: string } = {}) =>
        this.api.get('/products/get-all-product', { params: { page: params.page ?? 1, limit: params.limit ?? 10, query: params.query } });
    getProduct = (productId: number) => this.api.get(`/products/${productId}/get-product-details`);
    createProduct = (data: { name: string; price: string }) => this.api.post('/products/create-product', data);
    updateProduct = (productId: number, data: { name: string; price: string }) =>
        this.api.put(`/products/${productId}/update-product`, data);
    deleteProduct = (productId: number) => this.api.delete(`/products/${productId}/delete-product`);
}

const apiService = new ApiService();
export default apiService;
