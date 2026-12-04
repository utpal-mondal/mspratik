import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import { Search, X } from "lucide-react";
import { toast } from "react-toastify";
import withAuth from "../../components/withAuth";
import AccessDenied from "../../components/AccessDenied";
import usePermission from "../../hook/usePermission";
import { useDebounce } from "../../hook/useDebounce";
import {
  branchApi,
  checkDeleteAvailability,
  getApiErrorMessage,
  isApiConflict,
  type BranchData,
} from "../../lib/api";
import PageHeader from "./(component)/PageHeader";
import BranchTable from "./(component)/BranchTable";
import DeleteBranchModal from "./(component)/DeleteBranchModal";
import CreateBranchDrawer from "./(component)/CreateBranchDrawer";
import ViewBranchDrawer from "./(component)/ViewBranchDrawer";
import Pagination from "../../components/ui/Pagination";

const BranchesPage = () => {
  const { canAccess } = usePermission();
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BranchData | null>(null);
  const [viewBranch, setViewBranch] = useState<BranchData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BranchData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);

  const debouncedQuery = useDebounce(searchQuery, 400);

  const getBranches = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      setLoading(true);
      const response = await branchApi.getBranches(debouncedQuery);
      if (currentRequestId === requestId.current) {
        setBranches(response?.data || []);
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Error fetching branches:", error);
        toast.error("Failed to fetch branches");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [debouncedQuery]);

  useEffect(() => {
    void getBranches();
    return () => {
      requestId.current += 1;
    };
  }, [getBranches]);

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(branches.length / limit));
    if (page > lastPage) setPage(lastPage);
  }, [branches.length, limit, page]);

  const pageBranches = branches.slice((page - 1) * limit, page * limit);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await branchApi.deleteBranch(deleteTarget.id);
      setBranches((current) => current.filter((branch) => branch.id !== deleteTarget.id));
      toast.success("Branch deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting branch:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete branch"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("branch", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking branch delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify branch usage"));
    }
  };

  const total = branches.length;

  if (!canAccess("branch.view")) return <AccessDenied />;

  return (
    <>
      <Head>
        <title>Branches | Pratik Transport</title>
        <meta name="description" content="Branch list" />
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
              <h2 className="text-base font-semibold text-[#0F2A47]">Branch list</h2>
              <div className="relative w-full sm:max-w-[260px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8896]"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="Search branch..."
                  value={searchQuery}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  className="h-10 w-full rounded border border-[#C5CFDB] bg-white pl-9 pr-8 text-[13px] text-[#17222E] placeholder-[#7B8896] focus:border-[#0F2A47] focus:outline-none focus:ring-2 focus:ring-[#0F2A47]/20"
                />
                {searchQuery !== "" && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#7B8896] transition-colors hover:text-[#3B4957]"
                    title="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            <BranchTable
              branches={pageBranches}
              loading={loading}
              onView={setViewBranch}
              onEdit={(branch) => {
                setCreateOpen(false);
                setEditTarget(branch);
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

      <ViewBranchDrawer
        branch={viewBranch}
        onClose={() => setViewBranch(null)}
        onEdit={(branch) => {
          setCreateOpen(false);
          setEditTarget(branch);
        }}
      />
      <DeleteBranchModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        branchName={deleteTarget?.name}
        isDeleting={deleting}
      />
      <CreateBranchDrawer
        isOpen={createOpen || editTarget !== null}
        branch={editTarget}
        onClose={() => {
          setCreateOpen(false);
          setEditTarget(null);
        }}
        onSaved={() => {
          setCreateOpen(false);
          setEditTarget(null);
          void getBranches();
        }}
      />
    </>
  );
};

export default withAuth(BranchesPage);
