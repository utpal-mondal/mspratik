import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import { toast } from "react-toastify";
import withAuth from "@/components/withAuth";
import Pagination from "@/components/ui/Pagination";
import type { DateRange } from "@/components/ui/DateRangePicker";
import apiService from "@/services/api";
import { useDebounce } from "@/hook/useDebounce";
import { subDays, toDateParam } from "@/utils/dateRangeUtils";
import type {
  ClientRateChartLookups,
  ClientRateChartRecord,
} from "@/types/client-rate-chart/types";
import PageHeader from "./(component)/PageHeader";
import FilterSection from "./(component)/FilterSection";
import ClientRateChartTable from "./(component)/ClientRateChartTable";
import ClientRateChartModal from "./(component)/ClientRateChartModal";
import ViewClientRateChartDrawer from "./(component)/ViewClientRateChartDrawer";
import DeleteClientRateChartModal from "./(component)/DeleteClientRateChartModal";

const emptyLookups: ClientRateChartLookups = {
  clients: [],
  products: [],
  loading_points: [],
  unloading_points: [],
};

const ClientRateChartPage = () => {
  const [entries, setEntries] = useState<ClientRateChartRecord[]>([]);
  const [lookups, setLookups] = useState<ClientRateChartLookups>(emptyLookups);
  const [lookupsError, setLookupsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | null>(() => ({
    startDate: subDays(new Date(), 29),
    endDate: new Date(),
  }));
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ClientRateChartRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<ClientRateChartRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClientRateChartRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedQuery = useDebounce(searchQuery, 400);
  const limit = 10;

  const getEntries = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllClientRateCharts({
        page,
        limit,
        query: debouncedQuery || undefined,
        start_date: dateRange ? toDateParam(dateRange.startDate) : undefined,
        end_date: dateRange ? toDateParam(dateRange.endDate) : undefined,
      });
      const payload = response.data;
      if (!Array.isArray(payload?.data) || !payload?.meta) {
        throw new Error("Client rate chart list was not returned");
      }
      setEntries(payload.data);
      setTotal(Number(payload.meta.total) || 0);
    } catch (error) {
      console.error("Error fetching client rate charts:", error);
      toast.error("Failed to fetch client rate charts");
    } finally {
      setLoading(false);
    }
  }, [dateRange, debouncedQuery, page]);

  useEffect(() => {
    void getEntries();
  }, [getEntries]);

  useEffect(() => {
    let active = true;
    const loadLookups = async () => {
      try {
        const response = await apiService.getClientRateChartLookups();
        const data = response.data?.data;
        if (
          !Array.isArray(data?.clients) ||
          !Array.isArray(data?.products) ||
          !Array.isArray(data?.loading_points) ||
          !Array.isArray(data?.unloading_points)
        ) {
          throw new Error("Client rate chart options were not returned");
        }
        if (active) {
          setLookups(data);
          setLookupsError("");
        }
      } catch (error) {
        console.error("Error loading client rate chart options:", error);
        if (active) {
          setLookupsError("Unable to load client, product, and location options.");
          toast.error("Failed to load client rate chart options");
        }
      }
    };
    void loadLookups();
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (entry: ClientRateChartRecord) => {
    setViewTarget(null);
    setEditTarget(entry);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    setEditTarget(null);
    void getEntries();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiService.deleteClientRateChart(deleteTarget.id);
      toast.success("Client rate chart deleted successfully");
      setDeleteTarget(null);
      void getEntries();
    } catch (error) {
      console.error("Error deleting client rate chart:", error);
      toast.error("Failed to delete client rate chart");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Client Rate Chart | Pratik Transport</title>
        <meta name="description" content="Manage client rate chart entries" />
      </Head>

      <main className="min-h-screen flex-1 bg-[#F2F5F9] px-2 py-6 text-[#17222E] sm:px-6 sm:py-10 md:px-8 md:py-12">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader total={total} onAdd={openCreate} />
          <div className="relative rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <FilterSection
              searchQuery={searchQuery}
              onSearchChange={(value) => {
                setSearchQuery(value);
                setPage(1);
              }}
              dateRange={dateRange}
              onDateRangeChange={(range) => {
                setDateRange(range);
                setPage(1);
              }}
            />
            <div className="overflow-hidden rounded-b-md">
              <ClientRateChartTable
                entries={entries}
                loading={loading}
                onView={setViewTarget}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
              />
              <Pagination
                currentPage={page}
                total={total}
                perPage={limit}
                onPageChange={setPage}
              />
            </div>
          </div>
        </div>
      </main>

      <ClientRateChartModal
        isOpen={formOpen}
        entry={editTarget}
        lookups={lookups}
        lookupsError={lookupsError}
        onClose={() => {
          setFormOpen(false);
          setEditTarget(null);
        }}
        onSaved={handleSaved}
      />
      <ViewClientRateChartDrawer
        entry={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={openEdit}
      />
      <DeleteClientRateChartModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        entryLabel={
          deleteTarget
            ? `${deleteTarget.client?.client_name || "Entry"} · ${deleteTarget.product?.name || "Product"}`
            : undefined
        }
        isDeleting={deleting}
      />
    </>
  );
};

export default withAuth(ClientRateChartPage);
