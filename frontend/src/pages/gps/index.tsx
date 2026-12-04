import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import { Radio, Plus, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import PermissionGate from "@/components/PermissionGate";
import withAuth from "@/components/withAuth";
import AccessDenied from "@/components/AccessDenied";
import Pagination from "@/components/ui/Pagination";
import usePermission from "@/hook/usePermission";
import { useDebounce } from "@/hook/useDebounce";
import {
  checkDeleteAvailability,
  getApiErrorMessage,
  gpsApi,
  isApiConflict,
  type GPSData,
} from "@/lib/api";
import GPSTable from "./(component)/GPSTable";
import GPSFormDrawer from "./(component)/GPSFormDrawer";
import GPSViewDrawer from "./(component)/GPSViewDrawer";
import DeleteGPSModal from "./(component)/DeleteGPSModal";

const GPSPage = () => {
  const { canAccess } = usePermission();
  const [records, setRecords] = useState<GPSData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<GPSData | null>(null);
  const [viewTarget, setViewTarget] = useState<GPSData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GPSData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);
  const limit = 10;
  const debouncedQuery = useDebounce(searchQuery, 400);

  const getRecords = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      setLoading(true);
      const response = await gpsApi.getGPSRecords(debouncedQuery);
      if (!Array.isArray(response?.data)) {
        throw new Error("GPS record list was not returned");
      }
      if (currentRequestId === requestId.current) setRecords(response.data);
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Error fetching GPS records:", error);
        toast.error("Failed to fetch GPS records");
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    void getRecords();
    return () => {
      requestId.current += 1;
    };
  }, [getRecords]);

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(records.length / limit));
    if (page > lastPage) setPage(lastPage);
  }, [records.length, page]);

  const pageRecords = records.slice((page - 1) * limit, page * limit);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await gpsApi.deleteGPS(deleteTarget.id);
      setRecords((current) =>
        current.filter((record) => record.id !== deleteTarget.id),
      );
      toast.success("GPS record deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting GPS record:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete GPS record"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("gps", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking GPS delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify GPS record usage"));
    }
  };

  if (!canAccess("gps.view")) return <AccessDenied />;

  return (
    <>
      <Head>
        <title>GPS Management | Pratik Transport</title>
        <meta name="description" content="Manage GPS devices" />
      </Head>
      <main className="min-h-screen flex-1 bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 text-[#17222E] md:px-8 md:py-12">
        <div className="mx-auto flex flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#4D6178]">
                GPS Master · {records.length} records
              </div>
              <h1 className="m-0 text-[24px] font-semibold leading-[1.2] text-[#0F2A47]">
                GPS
              </h1>
              <p className="m-0 text-[15px] leading-[1.5] text-[#4D5B6A]">
                Manage GPS IDs, activation dates, and vendors.
              </p>
            </div>
            <PermissionGate permission="gps.create">
              <button
                type="button"
                onClick={() => {
                  setEditTarget(null);
                  setFormOpen(true);
                }}
                className="ml-auto flex h-11 items-center gap-2 rounded border border-blue-600 bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
              >
                <Plus size={15} />
                Add
              </button>
            </PermissionGate>
          </div>

          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5DDE6] px-4 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-[#0F2A47]">GPS list</h2>
              <div className="relative w-full sm:max-w-[260px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8896]"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="Search GPS ID or vendor..."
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
            <GPSTable
              records={pageRecords}
              loading={loading}
              onView={setViewTarget}
              onEdit={(record) => {
                setFormOpen(false);
                setEditTarget(record);
              }}
              onDelete={requestDelete}
            />
            <Pagination
              currentPage={page}
              total={records.length}
              perPage={limit}
              onPageChange={setPage}
            />
          </section>
        </div>
      </main>

      <GPSViewDrawer
        record={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={(record) => {
          setFormOpen(false);
          setEditTarget(record);
        }}
      />
      <DeleteGPSModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        gpsID={deleteTarget?.gps_id}
        isDeleting={deleting}
      />
      <GPSFormDrawer
        isOpen={formOpen || editTarget !== null}
        record={editTarget}
        onClose={() => {
          setFormOpen(false);
          setEditTarget(null);
        }}
        onSaved={() => {
          setFormOpen(false);
          setEditTarget(null);
          void getRecords();
        }}
      />
    </>
  );
};

export default withAuth(GPSPage);
