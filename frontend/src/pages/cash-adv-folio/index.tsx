import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Banknote, Eye, List, Pencil, Plus, Trash2, Truck } from "lucide-react";
import { toast } from "react-toastify";
import withAuth from "../../components/withAuth";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import ActionMenu from "@/components/ui/ActionMenu";
import PermissionGate from "@/components/PermissionGate";
import Pagination from "@/components/ui/Pagination";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { useDebounce } from "@/hook/useDebounce";
import {
  folioApi,
  getApiErrorMessage,
  isApiConflict,
  type FolioBranch,
  type FolioData,
} from "@/lib/api";
import CreateFolioModal, {
  type FolioFormValues,
} from "./(component)/CreateFolioModal";
import FilterSection from "./(component)/FilterSection";
import ViewFolioDrawer from "./(component)/ViewFolioDrawer";
import ExtraFuelCashModal from "./(component)/ExtraFuelCashModal";

const last30Days = (): DateRange => {
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 29);
  return { startDate, endDate };
};

const formatDateParam = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatINR = (value: number | null) =>
  value == null
    ? "-"
    : value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const formatDisplayDate = (value: string) => {
  const dateOnly = value.slice(0, 10);
  const date = new Date(`${dateOnly}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const CashAdvFolioPage = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | null>(() => last30Days());
  const [folios, setFolios] = useState<FolioData[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 25;
  const [branches, setBranches] = useState<FolioBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<FolioData | null>(null);
  const [editTarget, setEditTarget] = useState<FolioData | null>(null);
  const [extraFuelCashTarget, setExtraFuelCashTarget] = useState<FolioData | null>(null);
  const [extraFuelCashMode, setExtraFuelCashMode] = useState<"entry" | "view">("entry");
  const [deleteTarget, setDeleteTarget] = useState<FolioData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);
  const dateRangeEdited = useRef(false);
  const debouncedSearch = useDebounce(search, 400);

  const getFolios = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      setLoading(true);
      const response = await folioApi.getFolios(
        debouncedSearch,
        dateRange ? formatDateParam(dateRange.startDate) : undefined,
        dateRange ? formatDateParam(dateRange.endDate) : undefined,
        page,
        limit,
      );
      if (!Array.isArray(response?.data)) {
        throw new Error("Folio list was not returned");
      }
      if (currentRequestId === requestId.current) {
        setFolios(response.data);
        const totalCount = Number(response?.meta?.total);
        setTotal(
          Number.isFinite(totalCount)
            ? Math.max(totalCount, response.data.length)
            : response.data.length,
        );

        const latestDate = response?.meta?.latest_date;
        const currentEndDate = dateRange ? formatDateParam(dateRange.endDate) : "";
        if (
          !dateRangeEdited.current &&
          dateRange &&
          typeof latestDate === "string" &&
          latestDate > currentEndDate
        ) {
          const [year, month, day] = latestDate.split("-").map(Number);
          setDateRange((previous) =>
            previous
              ? { ...previous, endDate: new Date(year, month - 1, day) }
              : previous,
          );
        }
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Error fetching folios:", error);
        toast.error("Failed to fetch folios");
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, [debouncedSearch, dateRange, page, limit]);

  useEffect(() => {
    void getFolios();
    return () => {
      requestId.current += 1;
    };
  }, [getFolios]);

  // If the result set shrinks (e.g. filters changed elsewhere), don't strand
  // the user on a page that no longer exists.
  useEffect(() => {
    if (loading) return;
    const lastPage = Math.max(1, Math.ceil(total / limit));
    if (page > lastPage) setPage(lastPage);
  }, [loading, total, limit, page]);

  useEffect(() => {
    let active = true;
    const getBranches = async () => {
      try {
        setBranchesLoading(true);
        const response = await folioApi.getBranches();
        if (!Array.isArray(response?.data)) {
          throw new Error("Branch list was not returned");
        }
        if (active) setBranches(response.data);
      } catch (error) {
        console.error("Error fetching folio branches:", error);
        if (active) toast.error("Failed to fetch branches");
      } finally {
        if (active) setBranchesLoading(false);
      }
    };
    void getBranches();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveFolio = async (
    values: FolioFormValues,
    folioId?: number,
  ) => {
    const input = {
      branch_id: values.branchId,
      folio_no: values.folioNo,
      folio_number_token: values.folioNumberToken,
      amount: values.amount,
      bank_payment: values.bankPayment,
      date: values.date,
      remark: values.remark,
      folio_type: values.folioType,
    };
    if (folioId) {
      await folioApi.updateFolio(folioId, input);
    } else {
      await folioApi.createFolio(input);
    }
    toast.success(`Folio ${folioId ? "updated" : "created"} successfully`);
    setIsModalOpen(false);
    setEditTarget(null);

    // Keep the saved folio visible if its date falls outside the active filter.
    const [year, month, day] = values.date.split("-").map(Number);
    const folioDate = new Date(year, month - 1, day);
    let filtersChanged = page !== 1;
    setPage(1);
    if (dateRange) {
      const startDay = formatDateParam(dateRange.startDate);
      const endDay = formatDateParam(dateRange.endDate);
      if (values.date < startDay || values.date > endDay) {
        setDateRange({
          startDate: values.date < startDay ? folioDate : dateRange.startDate,
          endDate: values.date > endDay ? folioDate : dateRange.endDate,
        });
        filtersChanged = true;
      }
    }
    if (!filtersChanged) void getFolios();
  };

  const handleViewFolio = (folio: FolioData) => {
    setViewTarget(folio);
  };

  const handleEditFolio = (folio: FolioData) => {
    setViewTarget(null);
    setIsModalOpen(false);
    setEditTarget(folio);
  };

  const handleDeleteFolio = async () => {
    if (!deleteTarget || deleteTarget.no_of_trips > 0) return;
    try {
      setDeleting(true);
      await folioApi.deleteFolio(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Folio deleted successfully");
      void getFolios();
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting folio:", error);
      toast.error(
        getApiErrorMessage(
          error,
          "Failed to delete folio. Folios with loading entries cannot be deleted.",
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  const requestDeleteFolio = (folio: FolioData) => {
    if (folio.no_of_trips > 0) {
      toast.error("Cannot delete a folio that has loading entries.");
      return;
    }

    setDeleteTarget(folio);
  };

  const thCls =
    "px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 whitespace-nowrap";
  const tdCls = "px-4 py-3 text-[13px] text-[#17222E] whitespace-nowrap";

  return (
    <>
      <Head>
        <title>Cash Adv. Folio | Pratik Transport</title>
        <meta name="description" content="Cash advance folio" />
      </Head>

      <main className="min-h-screen flex-1 bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 text-[#17222E] md:px-8 md:py-12">
        <div className="mx-auto flex min-w-0 flex-col gap-5 sm:gap-7">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-[24px] font-semibold leading-[1.2] text-[#0F2A47]">
                Cash Advance Folio
              </h1>
              <div className="text-[15px] leading-[1.5] text-[#4D5B6A]">
                Manage your cash advance folios and entries.
              </div>
            </div>
            <PermissionGate permission="folio.create">
              <button
                type="button"
                onClick={() => {
                  setEditTarget(null);
                  setIsModalOpen(true);
                }}
                disabled={branchesLoading}
                className="ml-auto flex h-11 items-center gap-2 rounded border border-blue-600 bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={15} />
                Create Folio
              </button>
            </PermissionGate>
          </div>

          <div className="rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <div className="relative z-20 flex min-w-0 flex-wrap items-end justify-between gap-3 rounded-t-md border-b border-[#D5DDE6] px-2 py-4 sm:px-6">
              <div className="flex items-baseline gap-2">
                <div className="text-base font-semibold text-[#0F2A47]">Folio List</div>
                {/* <div className="text-[13px] text-[#5B6A7A]">({total})</div> */}
              </div>
              <FilterSection
                search={search}
                onSearchChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                dateRange={dateRange}
                onDateRangeChange={(range) => {
                  dateRangeEdited.current = true;
                  setDateRange(range);
                  setPage(1);
                }}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse">
                <thead>
                  <tr className="border-b border-[#D5DDE6] bg-[#F8FAFC] text-left">
                    <th className={thCls}>Action</th>
                    <th className={thCls}>Folio Date</th>
                    <th className={thCls}>Folio No</th>
                    <th className={thCls}>Branch</th>
                    <th className={`${thCls} text-right`}>Amount</th>
                    <th className={`${thCls} text-right`}>Bank Amount</th>
                    <th className={thCls}>Remark</th>
                    <th className={`${thCls} text-center`}>No Of Trips</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-10 text-center text-[13px] text-gray-400">
                        Loading folios...
                      </td>
                    </tr>
                  ) : folios.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-10 text-center text-[13px] text-gray-400">
                        No entries found
                      </td>
                    </tr>
                  ) : (
                    folios.map((folio) => (
                      <tr
                        key={folio.id}
                        className="border-b border-[#EDF1F6] last:border-b-0 hover:bg-[#F8FAFC]"
                      >
                        <td className={`${tdCls} relative`}>
                          <ActionMenu
                            buttonLabel={`Folio actions for ${folio.folio_no}`}
                            buttonText="Action"
                            items={[
                              {
                                label: "View",
                                icon: Eye,
                                permission: "folio.view",
                                onClick: () => handleViewFolio(folio),
                              },
                              {
                                label: "Edit",
                                icon: Pencil,
                                permission: "folio.edit",
                                onClick: () => handleEditFolio(folio),
                              },
                              {
                                label: "Loading Entry",
                                icon: Truck,
                                permission: "folio.view",
                                onClick: () => void router.push(`/loading-entry/${folio.id}`),
                              },
                              {
                                label: "Extra Fuel & Cash Entry",
                                icon: Banknote,
                                permission: "folio.edit",
                                onClick: () => {
                                  setExtraFuelCashMode("entry");
                                  setExtraFuelCashTarget(folio);
                                },
                              },
                              {
                                label: "Extra Fuel & Cash View",
                                icon: List,
                                permission: "folio.view",
                                onClick: () => {
                                  setExtraFuelCashMode("view");
                                  setExtraFuelCashTarget(folio);
                                },
                              },
                              {
                                label: "Delete",
                                icon: Trash2,
                                permission: "folio.delete",
                                danger: true,
                                onClick: () => requestDeleteFolio(folio),
                              },
                            ]}
                          />
                        </td>
                        <td className={tdCls}>{formatDisplayDate(folio.date)}</td>
                        <td className={`${tdCls} font-medium`}>{folio.folio_no}</td>
                        <td className={`${tdCls} capitalize`}>{folio.branch.name}</td>
                        <td className={`${tdCls} text-right font-medium`}>
                          {formatINR(folio.amount)}
                        </td>
                        <td className={`${tdCls} text-right font-medium`}>
                          {formatINR(folio.bank_payment)}
                        </td>
                        <td className={`${tdCls} max-w-[250px] truncate`} title={folio.remark}>
                          {folio.remark || "-"}
                        </td>
                        <td className={`${tdCls} text-center font-medium`}>
                          <button
                            type="button"
                            onClick={() => handleViewFolio(folio)}
                            className="cursor-pointer text-blue-600 hover:underline"
                            title="View folio details"
                          >
                            {folio.no_of_trips}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="overflow-hidden rounded-b-md">
              <Pagination
                currentPage={page}
                total={total}
                perPage={limit}
                onPageChange={(nextPage) => {
                  const totalPages = Math.max(1, Math.ceil(total / limit));
                  if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
                  setPage(nextPage);
                }}
              />
            </div>
          </div>
        </div>
      </main>

      <ViewFolioDrawer
        folio={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={handleEditFolio}
      />

      <ExtraFuelCashModal
        isOpen={extraFuelCashTarget !== null}
        mode={extraFuelCashMode}
        folio={extraFuelCashTarget}
        onClose={() => setExtraFuelCashTarget(null)}
      />

      <DeleteConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteFolio()}
        title="Delete Folio"
        itemType="folio"
        itemName={deleteTarget?.folio_no}
        isDeleting={deleting}
      />

      <CreateFolioModal
        isOpen={isModalOpen || editTarget !== null}
        onClose={() => {
          setIsModalOpen(false);
          setEditTarget(null);
        }}
        onSave={handleSaveFolio}
        branches={branches}
        folio={editTarget}
      />
    </>
  );
};

export default withAuth(CashAdvFolioPage);
