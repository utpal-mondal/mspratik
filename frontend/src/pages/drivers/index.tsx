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
import DriverTable from "./(component)/DriverTable";
import DeleteDriverModal from "./(component)/DeleteDriverModal";
import CreateDriverDrawer from "./(component)/CreateDriverDrawer";
import EditDriverDrawer from "./(component)/EditDriverDrawer";
import DriverDocumentsModal from "./(component)/DriverDocumentsModal";
import ViewDriverDrawer from "./(component)/ViewDriverDrawer";
import Pagination from "../../components/ui/Pagination";
import type { DocumentUploadPayload } from "./(component)/DriverDocumentsModal";
import { DriverRecord } from "@/types/drivers/types";

const DriversPage = () => {
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DriverRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<DriverRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<DriverRecord | null>(null);
  const [documentsTarget, setDocumentsTarget] = useState<DriverRecord | null>(null);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);

  const debouncedQuery = useDebounce(searchQuery, 400);

  const getDrivers = async () => {
    try {
      setLoading(true);
      const res = await apiService.getAllDrivers({
        page,
        limit,
        query: debouncedQuery || undefined,
      });
      setDrivers(res?.data?.data || []);
      setTotal(res?.data?.meta?.total || 0);
    } catch (error) {
      console.error("Error fetching drivers:", error);
      toast.error("Failed to fetch drivers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDrivers();
  }, [page, limit, debouncedQuery]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleDriverCreated = () => {
    setCreateOpen(false);
    if (page === 1) {
      getDrivers();
    } else {
      setPage(1);
    }
  };

  const handleDriverUpdated = () => {
    setEditTarget(null);
    getDrivers();
  };

  const handleDocumentsUpload = async (payload: DocumentUploadPayload) => {
    if (!documentsTarget) return;

    let uploaded = 0;
    setUploadingDocuments(true);
    try {
      for (const item of payload.files) {
        const formData = new FormData();
        formData.append("document_type", item.documentType);
        if (payload.expiryDate) formData.append("expiry_date", payload.expiryDate);
        formData.append("file", item.file);
        await apiService.uploadDriverDocument(documentsTarget.id, formData);
        uploaded += 1;
      }

      toast.success(
        uploaded === 1 ? "Document uploaded successfully" : `${uploaded} documents uploaded successfully`,
      );
      setDocumentsTarget(null);
    } catch (error) {
      console.error("Error uploading driver documents:", error);
      toast.error(`Uploaded ${uploaded} of ${payload.files.length} documents`);
    } finally {
      setUploadingDocuments(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiService.deleteDriver(deleteTarget.id);
      setDrivers(drivers.filter((d) => d.id !== deleteTarget.id));
      setTotal((prev) => Math.max(prev - 1, 0));
      toast.success("Driver deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting driver:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete driver"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("driver", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking driver delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify driver usage"));
    }
  };

  return (
    <>
      <Head>
        <title>Drivers | Pratik Transport</title>
        <meta name="description" content="Driver list" />
      </Head>

      <main className="flex-1 min-h-screen bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 md:px-8 md:py-12 text-[#17222E]">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader total={total} onAddDriver={() => setCreateOpen(true)} />

          <div className="bg-white border border-[#D5DDE6] rounded-md overflow-hidden shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <FilterSection
              title="Driver list"
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
            />

            <DriverTable
              drivers={drivers}
              loading={loading}
              onView={setViewTarget}
              onEdit={setEditTarget}
              onDelete={requestDelete}
              onDocuments={setDocumentsTarget}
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

      <CreateDriverDrawer
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleDriverCreated}
      />

      <EditDriverDrawer
        driver={editTarget}
        onClose={() => setEditTarget(null)}
        onUpdated={handleDriverUpdated}
      />

      <ViewDriverDrawer
        driver={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={setEditTarget}
      />

      <DeleteDriverModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        driverName={deleteTarget?.driver_name}
        isDeleting={deleting}
      />

      <DriverDocumentsModal
        driver={documentsTarget}
        onClose={() => setDocumentsTarget(null)}
        onUpload={handleDocumentsUpload}
        isUploading={uploadingDocuments}
      />
    </>
  );
};

export default withAuth(DriversPage);
