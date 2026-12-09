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
  BrokerRateChartLookups,
  BrokerRateChartRecord,
} from "@/types/broker-rate-chart/types";
import PageHeader from "./(component)/PageHeader";
import FilterSection from "./(component)/FilterSection";
import BrokerRateChartTable from "./(component)/BrokerRateChartTable";
import BrokerRateChartModal from "./(component)/BrokerRateChartModal";
import ViewBrokerRateChartDrawer from "./(component)/ViewBrokerRateChartDrawer";
import DeleteBrokerRateChartModal from "./(component)/DeleteBrokerRateChartModal";

const emptyLookups: BrokerRateChartLookups = {
  clients: [],
  products: [],
  loading_points: [],
  unloading_points: [],
};

const BrokerRateChartPage = () => {
  const [entries, setEntries] = useState<BrokerRateChartRecord[]>([]);
  const [lookups, setLookups] = useState<BrokerRateChartLookups>(emptyLookups);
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
  const [editTarget, setEditTarget] = useState<BrokerRateChartRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<BrokerRateChartRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BrokerRateChartRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedQuery = useDebounce(searchQuery, 400);
  const limit = 10;

  const getEntries = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllBrokerRateCharts({
        page,
        limit,
        query: debouncedQuery || undefined,
        start_date: dateRange ? toDateParam(dateRange.startDate) : undefined,
        end_date: dateRange ? toDateParam(dateRange.endDate) : undefined,
      });
      const payload = response.data;
      if (!Array.isArray(payload?.data) || !payload?.meta) {
        throw new Error("Broker rate chart list was not returned");
      }
      setEntries(payload.data);
      setTotal(Number(payload.meta.total) || 0);
    } catch (error) {
      console.error("Error fetching broker rate charts:", error);
      toast.error("Failed to fetch broker rate charts");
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
        const response = await apiService.getBrokerRateChartLookups();
        const data = response.data?.data;
        if (
          !Array.isArray(data?.clients) ||
          !Array.isArray(data?.products) ||
          !Array.isArray(data?.loading_points) ||
          !Array.isArray(data?.unloading_points)
        ) {
          throw new Error("Broker rate chart options were not returned");
        }
        if (active) {
          setLookups(data);
          setLookupsError("");
        }
      } catch (error) {
        console.error("Error loading broker rate chart options:", error);
        if (active) {
          setLookupsError("Unable to load client, product, and location options.");
          toast.error("Failed to load broker rate chart options");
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

  const openEdit = (entry: BrokerRateChartRecord) => {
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
      await apiService.deleteBrokerRateChart(deleteTarget.id);
      toast.success("Broker rate chart deleted successfully");
      setDeleteTarget(null);
      void getEntries();
    } catch (error) {
      console.error("Error deleting broker rate chart:", error);
      toast.error("Failed to delete broker rate chart");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Broker Rate Chart | Pratik Transport</title>
        <meta name="description" content="Manage broker rate chart entries" />
      </Head>

      <main className="min-h-screen flex-1 bg-[#F2F5F9] px-2 py-6 text-[#17222E] sm:px-6 sm:py-10 md:px-8 md:py-12">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader total={total} onAdd={openCreate} />
          <div className="relative rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <FilterSection
              searchQuery={searchQuery}
              dateRange={dateRange}
              onDateRangeChange={(range) => {
                setDateRange(range);
                setPage(1);
              }}
              onSearchChange={(value) => {
                setSearchQuery(value);
                setPage(1);
              }}
            />
            <div className="overflow-hidden rounded-b-md">
              <BrokerRateChartTable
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

      <BrokerRateChartModal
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
      <ViewBrokerRateChartDrawer
        entry={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={openEdit}
      />
      <DeleteBrokerRateChartModal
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

export default withAuth(BrokerRateChartPage);
