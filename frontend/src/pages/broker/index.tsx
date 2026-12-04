import { useEffect, useState } from "react";
import Head from "next/head";
import { toast } from "react-toastify";
import {
  checkDeleteAvailability,
  getApiErrorMessage,
  isApiConflict,
} from "@/lib/api";
import withAuth from "../../components/withAuth";
import apiService from "../../services/api";
import { useDebounce } from "../../hook/useDebounce";
import PageHeader from "./(component)/PageHeader";
import FilterSection from "./(component)/FilterSection";
import BrokerTable from "./(component)/BrokerTable";
import DeleteBrokerModal from "./(component)/DeleteBrokerModal";
import ViewBrokerDrawer from "./(component)/ViewBrokerDrawer";
import Pagination from "../../components/ui/Pagination";
import { BrokerRecord } from "@/types/brokers/types";

const BrokersPage = () => {
  const [brokers, setBrokers] = useState<BrokerRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BrokerRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<BrokerRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedQuery = useDebounce(searchQuery, 400);

  const getBrokers = async () => {
    try {
      setLoading(true);
      const res = await apiService.getAllBrokers({
        page,
        limit,
        query: debouncedQuery || undefined,
      });
      setBrokers(res?.data?.data || []);
      setTotal(res?.data?.meta?.total || 0);
    } catch (error) {
      console.error("Error fetching brokers:", error);
      toast.error("Failed to fetch brokers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBrokers();
  }, [page, limit, debouncedQuery]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiService.deleteBroker(deleteTarget.id);
      setBrokers(brokers.filter((b) => b.id !== deleteTarget.id));
      setTotal((prev) => Math.max(prev - 1, 0));
      toast.success("Broker deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting broker:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete broker"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("broker", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking broker delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify broker usage"));
    }
  };

  return (
    <>
      <Head>
        <title>Brokers | Pratik Transport</title>
        <meta name="description" content="Broker list" />
      </Head>

      <main className="flex-1 min-h-screen bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 md:px-8 md:py-12 text-[#17222E]">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader total={total} />

          <div className="bg-white border border-[#D5DDE6] rounded-md overflow-hidden shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <FilterSection
              title="Broker list"
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
            />

            <BrokerTable
              brokers={brokers}
              loading={loading}
              onView={setViewTarget}
              onDelete={requestDelete}
            />

            <Pagination
              currentPage={page}
              total={total}
              perPage={limit}
              onPageChange={setPage}
            />
          </div>
        </div>
      </main>

      <ViewBrokerDrawer broker={viewTarget} onClose={() => setViewTarget(null)} />

      <DeleteBrokerModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        brokerName={deleteTarget?.broker_name}
        isDeleting={deleting}
      />
    </>
  );
};

export default withAuth(BrokersPage);
