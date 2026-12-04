import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import { Search, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  checkDeleteAvailability,
  getApiErrorMessage,
  isApiConflict,
} from "@/lib/api";
import withAuth from "../../components/withAuth";
import AccessDenied from "../../components/AccessDenied";
import usePermission from "../../hook/usePermission";
import { useDebounce } from "../../hook/useDebounce";
import apiService, { type ConsignorRecord } from "../../services/api";
import PageHeader from "./(component)/PageHeader";
import ConsignorTable from "./(component)/ConsignorTable";
import DeleteConsignorModal from "./(component)/DeleteConsignorModal";
import ConsignorFormDrawer from "./(component)/ConsignorFormDrawer";
import ViewConsignorDrawer from "./(component)/ViewConsignorDrawer";
import Pagination from "../../components/ui/Pagination";

const ConsignorsPage = () => {
  const { canAccess } = usePermission();
  const [consignors, setConsignors] = useState<ConsignorRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ConsignorRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<ConsignorRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsignorRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);
  const limit = 10;
  const debouncedQuery = useDebounce(searchQuery, 400);

  const getConsignors = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      setLoading(true);
      const response = await apiService.getAllConsignors(debouncedQuery);
      const rows = response?.data?.data;
      if (!Array.isArray(rows)) {
        throw new Error("Consignor list was not returned");
      }
      if (currentRequestId === requestId.current) {
        setConsignors(rows);
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Error fetching consignors:", error);
        toast.error("Failed to fetch consignors");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [debouncedQuery]);

  useEffect(() => {
    void getConsignors();
    return () => {
      requestId.current += 1;
    };
  }, [getConsignors]);

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(consignors.length / limit));
    if (page > lastPage) setPage(lastPage);
  }, [consignors.length, page]);

  const pageConsignors = consignors.slice((page - 1) * limit, page * limit);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiService.deleteConsignor(deleteTarget.id);
      setConsignors((current) =>
        current.filter((consignor) => consignor.id !== deleteTarget.id),
      );
      toast.success("Consignor deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting consignor:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete consignor"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("consignor", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking consignor delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify consignor usage"));
    }
  };

  const total = consignors.length;

  if (!canAccess("consignor.view")) return <AccessDenied />;

  return (
    <>
      <Head>
        <title>Consignors | Pratik Transport</title>
        <meta name="description" content="Consignor list" />
      </Head>
      <main className="min-h-screen flex-1 bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 text-[#17222E] md:px-8 md:py-12">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader
            total={total}
            onAdd={() => {
              setEditTarget(null);
              setCreateOpen(true);
            }}
          />

          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5DDE6] px-4 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-[#0F2A47]">Consignor list</h2>
              <div className="relative w-full sm:max-w-[260px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8896]"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="Search consignors..."
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 w-full rounded border border-[#C5CFDB] bg-white pl-9 pr-8 text-[13px] text-[#17222E] placeholder-[#7B8896] focus:border-[#0F2A47] focus:outline-none focus:ring-2 focus:ring-[#0F2A47]/20"
                />
                {searchQuery !== "" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#7B8896] transition-colors hover:text-[#3B4957]"
                    title="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            <ConsignorTable
              consignors={pageConsignors}
              loading={loading}
              onView={setViewTarget}
              onEdit={(consignor) => {
                setCreateOpen(false);
                setEditTarget(consignor);
              }}
              onDelete={requestDelete}
            />

            <Pagination
              currentPage={page}
              total={total}
              perPage={limit}
              onPageChange={setPage}
            />
          </section>
        </div>
      </main>

      <ViewConsignorDrawer
        consignor={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={(consignor) => {
          setCreateOpen(false);
          setEditTarget(consignor);
        }}
      />
      <DeleteConsignorModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        consignorName={deleteTarget?.name}
        isDeleting={deleting}
      />
      <ConsignorFormDrawer
        isOpen={createOpen || editTarget !== null}
        consignor={editTarget}
        onClose={() => {
          setCreateOpen(false);
          setEditTarget(null);
        }}
        onSaved={() => {
          setCreateOpen(false);
          setEditTarget(null);
          void getConsignors();
        }}
      />
    </>
  );
};

export default withAuth(ConsignorsPage);
