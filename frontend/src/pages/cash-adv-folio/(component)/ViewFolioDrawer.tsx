import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Eye, Pencil } from "lucide-react";
import RightDrawer from "@/components/ui/RightDrawer";
import usePermission from "@/hook/usePermission";
import { tripApi, type FolioData, type FolioTripSummary } from "@/lib/api";
import ViewLoadingEntryDrawer from "./ViewLoadingEntryDrawer";

interface ViewFolioDrawerProps {
  folio: FolioData | null;
  onClose: () => void;
  onEdit: (folio: FolioData) => void;
}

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

const FolioDetail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <h2 className="text-sm font-semibold text-[#5B6A7A]">{label}</h2>
    <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#17222E]">{value}</p>
  </div>
);

const ViewFolioDrawer: React.FC<ViewFolioDrawerProps> = ({
  folio,
  onClose,
  onEdit,
}) => {
  const router = useRouter();
  const [trips, setTrips] = useState<FolioTripSummary[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [tripLoadError, setTripLoadError] = useState("");
  const [viewTripId, setViewTripId] = useState<number | null>(null);
  const { canAccess } = usePermission();
  const canViewTrips = canAccess("folio.view");
  const canEditTrip = canAccess("folio.edit");

  useEffect(() => {
    if (!folio) {
      setTrips([]);
      setTripLoadError("");
      return;
    }

    let active = true;
    const loadTrips = async () => {
      setTrips([]);
      setLoadingTrips(true);
      setTripLoadError("");
      try {
        const response = await tripApi.getFolioTrips(folio.id);
        if (!Array.isArray(response?.data)) {
          throw new Error("Folio trips were not returned");
        }
        if (active) setTrips(response.data);
      } catch (error) {
        console.error("Error fetching folio trips:", error);
        if (active) setTripLoadError("Unable to load trips for this folio.");
      } finally {
        if (active) setLoadingTrips(false);
      }
    };

    void loadTrips();
    return () => {
      active = false;
    };
  }, [folio?.id]);

  const handleEditTrip = (tripId: number) => {
    setViewTripId(null);
    onClose();
    void router.push(`/loading-entry/edit/${tripId}`);
  };

  const handleEditFolio = () => {
    if (!folio) return;
    onClose();
    onEdit(folio);
  };

  const thClass =
    "whitespace-nowrap px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500";
  const tdClass = "whitespace-nowrap px-3 py-2 text-[12px] text-[#17222E]";

  return (
    <>
      <RightDrawer
        isOpen={folio !== null}
        onClose={onClose}
        title="Folio Details"
        width="w-full max-w-5xl"
        onEdit={folio ? handleEditFolio : undefined}
        editPermission="folio.edit"
      >
        <div className="space-y-3 p-3">
          {folio && (
            <>
            <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
              <div className="grid grid-cols-1 gap-2 px-3 py-2.5 md:grid-cols-2 lg:grid-cols-3">
                <FolioDetail label="Folio No" value={folio.folio_no} />
                <FolioDetail label="Folio Date" value={formatDisplayDate(folio.date)} />
                <FolioDetail label="Branch" value={folio.branch.name} />
                <FolioDetail label="Folio Type" value={folio.folio_type} />
                <FolioDetail label="Amount" value={formatINR(folio.amount)} />
                <FolioDetail label="Bank Amount" value={formatINR(folio.bank_payment)} />
                <FolioDetail label="Remark" value={folio.remark || "-"} />
                <FolioDetail label="No Of Trips" value={String(folio.no_of_trips)} />
              </div>
            </section>

            <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
              <div className="border-b border-[#D5DDE6] px-4 py-3">
                <h2 className="text-sm font-semibold text-[#0F2A47]">
                  Loading Entries ({trips.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#D5DDE6] bg-[#F8FAFC]">
                      <th className={thClass}>GR/Challan No</th>
                      <th className={thClass}>Date</th>
                      <th className={thClass}>Invoice No</th>
                      <th className={thClass}>Product</th>
                      <th className={thClass}>Vehicle No</th>
                      <th className={thClass}>Loading Point</th>
                      <th className={thClass}>Unloading Point</th>
                      <th className={`${thClass} text-center`}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingTrips ? (
                      <tr>
                        <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-500">
                          Loading entries...
                        </td>
                      </tr>
                    ) : tripLoadError ? (
                      <tr>
                        <td colSpan={8} className="px-3 py-8 text-center text-sm text-red-600">
                          {tripLoadError}
                        </td>
                      </tr>
                    ) : trips.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-500">
                          No loading entries have been added to this folio.
                        </td>
                      </tr>
                    ) : (
                      trips.map((trip) => (
                        <tr
                          key={trip.id}
                          className="border-b border-[#EDF1F6] last:border-b-0 hover:bg-[#F8FAFC]"
                        >
                          <td className={`${tdClass} font-medium`}>{trip.gr_challan_no}</td>
                          <td className={tdClass}>{formatDisplayDate(trip.date)}</td>
                          <td className={tdClass}>{trip.invoice_no}</td>
                          <td className={tdClass}>{trip.product_name || "-"}</td>
                          <td className={tdClass}>
                            <div>{trip.vehicle_number || "-"}</div>
                            {trip.vehicle_rc_no && (
                              <div className="text-[11px] text-gray-500">
                                RC: {trip.vehicle_rc_no}
                              </div>
                            )}
                          </td>
                          <td className={tdClass}>{trip.loading_point_name || "-"}</td>
                          <td className={tdClass}>{trip.unloading_point_name || "-"}</td>
                          <td className={`${tdClass} text-center`}>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                hidden={!canViewTrips}
                                onClick={() => setViewTripId(trip.id)}
                                aria-label={`View loading entry ${trip.gr_challan_no}`}
                                title="View"
                                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#4D6178] hover:bg-[#E9EFF6] hover:text-[#0F2A47]"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                type="button"
                                hidden={!canEditTrip}
                                onClick={() => handleEditTrip(trip.id)}
                                aria-label={`Edit loading entry ${trip.gr_challan_no}`}
                                title="Edit"
                                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#4D6178] hover:bg-[#E9EFF6] hover:text-[#0F2A47]"
                              >
                                <Pencil size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            </>
          )}
        </div>
      </RightDrawer>
      <ViewLoadingEntryDrawer
        tripId={viewTripId}
        folio={folio}
        onClose={() => setViewTripId(null)}
        onEdit={handleEditTrip}
      />
    </>
  );
};

export default ViewFolioDrawer;
