import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import RightDrawer from "@/components/ui/RightDrawer";
import { SearchableDropdown } from "@/components/ui/SearchableDropdown";
import DatePicker from "@/components/ui/DatePicker";
import usePermission from "@/hook/usePermission";
import {
  extraFuelCashApi,
  getApiErrorMessage,
  tripApi,
  type ExtraFuelCashEntry,
  type FolioData,
  type FolioTripSummary,
} from "@/lib/api";
import type {
  TripLookup,
  TripLookups,
} from "@/features/loading-entry/types";
import EditExtraFuelCashDrawer from "./EditExtraFuelCashDrawer";

type ModalMode = "entry" | "view";
const CREATE_NEW_CHALLAN = "create-new";

interface ExtraFuelCashModalProps {
  isOpen: boolean;
  mode: ModalMode;
  folio: FolioData | null;
  onClose: () => void;
}

interface DropdownOption {
  value: string;
  label: string;
}

const localDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value: string) => {
  const parsed = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatAmount = (value: number | null | undefined) =>
  value == null
    ? "-"
    : value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const inputClass =
  "h-9 w-full rounded border border-[#C5CFDB] bg-white px-3 text-[13px] text-[#17222E] outline-none transition focus:border-[#0F2A47] focus:ring-2 focus:ring-[#0F2A47]/10";
const labelClass = "mb-0.5 block text-[13px] font-semibold text-[#5B6A7A]";

const Detail = ({ label, value }: { label: string; value: string | number }) => (
  <div className="min-w-0">
    <div className="text-xs font-medium text-[#687787]">{label}</div>
    <div className="mt-1 truncate text-[13px] font-medium text-[#17222E]" title={String(value)}>
      {value === "" ? "-" : value}
    </div>
  </div>
);

const entryNumber = (value: string) => {
  if (!value.trim()) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error("Values must be non-negative numbers");
  }
  return number;
};

const ExtraFuelCashModal: React.FC<ExtraFuelCashModalProps> = ({
  isOpen,
  mode,
  folio,
  onClose,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [trips, setTrips] = useState<FolioTripSummary[]>([]);
  const [pumps, setPumps] = useState<TripLookup[]>([]);
  const [entries, setEntries] = useState<ExtraFuelCashEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<ExtraFuelCashEntry | null>(null);
  const [selectedTripID, setSelectedTripID] = useState("");
  const [grChallanNo, setGrChallanNo] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [date, setDate] = useState(localDateValue(new Date()));
  const [fuelQty, setFuelQty] = useState("");
  const [fuelAdvance, setFuelAdvance] = useState("");
  const [pumpID, setPumpID] = useState("");
  const [cashAdvance, setCashAdvance] = useState("");
  const [remark, setRemark] = useState("");
  const grChallanInputRef = useRef<HTMLInputElement>(null);
  const { canAccess } = usePermission();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (selectedTripID === CREATE_NEW_CHALLAN) {
      grChallanInputRef.current?.focus();
    }
  }, [selectedTripID]);

  useEffect(() => {
    if (!isOpen || !folio) return;
    let active = true;
    setLoading(true);
    setLoadError("");
    setTrips([]);
    setEntries([]);
    setEditingEntry(null);
    setSelectedTripID("");
    setGrChallanNo("");
    setVehicleNumber("");
    setDate(localDateValue(new Date()));
    setFuelQty("");
    setFuelAdvance("");
    setPumpID("");
    setCashAdvance("");
    setRemark("");

    const loadData = async () => {
      try {
        if (mode === "entry") {
          const [tripResponse, lookupResponse] = await Promise.all([
            tripApi.getFolioTrips(folio.id),
            tripApi.getLookups(),
          ]);
          if (!Array.isArray(tripResponse?.data) || !lookupResponse?.data) {
            throw new Error("Folio loading entries or lookups were not returned");
          }
          const lookups = lookupResponse.data as TripLookups;
          if (!Array.isArray(lookups.pumps)) {
            throw new Error("Pump options were not returned");
          }
          if (active) {
            setTrips(tripResponse.data);
            setPumps(lookups.pumps);
          }
        } else {
          const response = await extraFuelCashApi.getFolioEntries(folio.id);
          if (!Array.isArray(response?.data)) {
            throw new Error("Extra fuel and cash entries were not returned");
          }
          if (active) setEntries(response.data);
        }
      } catch (error) {
        console.error("Error loading extra fuel/cash modal data:", error);
        if (active) {
          setLoadError(
            getApiErrorMessage(error, "Unable to load extra fuel and cash details."),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [folio, isOpen, mode]);

  const closeEditDrawer = useCallback(() => setEditingEntry(null), []);
  const handleEntrySaved = useCallback((updatedEntry: ExtraFuelCashEntry) => {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === updatedEntry.id ? updatedEntry : entry,
      ),
    );
    setEditingEntry(null);
  }, []);

  if (!mounted || typeof document === "undefined") return null;

  const selectedTrip =
    trips.find((trip) => String(trip.id) === selectedTripID) || null;
  const isCreateNewChallan = selectedTripID === CREATE_NEW_CHALLAN;
  const tripOptions: DropdownOption[] = [
    { value: CREATE_NEW_CHALLAN, label: "Create New" },
    ...trips.map((trip) => ({
      value: String(trip.id),
      label: trip.gr_challan_no,
    })),
  ];
  const pumpOptions: DropdownOption[] = pumps.map((pump) => ({
    value: String(pump.id),
    label: pump.name,
  }));
  const selectedPump =
    pumpOptions.find((option) => option.value === pumpID) || null;
  const selectedTripOption =
    tripOptions.find((option) => option.value === selectedTripID) || null;

  const handleSave = async () => {
    if (!folio) return;
    if (!selectedTripID) {
      toast.error("Select an existing challan or choose Create New");
      return;
    }
    if (isCreateNewChallan && !grChallanNo.trim()) {
      toast.error("GR/Challan No is required for a new challan");
      return;
    }

    try {
      const fuelQtyValue = entryNumber(fuelQty);
      const fuelAdvanceValue = entryNumber(fuelAdvance);
      const cashAdvanceValue = entryNumber(cashAdvance);

      setSaving(true);
      await extraFuelCashApi.createEntry(folio.id, {
        trip_id: selectedTrip?.id ?? null,
        gr_challan_no: grChallanNo,
        date: date || localDateValue(new Date()),
        vehicle_number: vehicleNumber,
        fuel_qty: fuelQtyValue,
        fuel_advance: fuelAdvanceValue,
        pump_id: pumpID ? Number(pumpID) : null,
        cash_advance: cashAdvanceValue,
        remark,
      });
      toast.success("Extra fuel and cash entry saved");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : getApiErrorMessage(error, "Failed to save extra fuel and cash entry"),
      );
    } finally {
      setSaving(false);
    }
  };

  const folioDetails = folio ? (
    <section className="rounded-md border border-[#D5DDE6] bg-[#F8FAFC] p-2.5">
      <h4 className="mb-2 text-sm font-semibold text-[#0F2A47]">Folio Details</h4>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Detail label="Folio No" value={folio.folio_no} />
        <Detail label="Date" value={formatDate(folio.date)} />
        <Detail label="Advance Amount" value={formatAmount(folio.amount)} />
        <Detail label="Branch" value={folio.branch?.name || "-"} />
      </div>
    </section>
  ) : null;

  const entriesView =
    entries.length === 0 ? (
      <div className="py-10 text-center text-sm text-[#5B6A7A]">
        No extra fuel and cash entries found for this folio.
      </div>
    ) : (
      <div className="overflow-x-auto rounded-md border border-[#D5DDE6]">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead className="bg-[#F8FAFC]">
            <tr className="border-b border-[#D5DDE6]">
              {[
                "Entry Date",
                "GR/Challan No",
                "Vehicle No",
                "Fuel Qty",
                "Fuel Advance",
                "Pump Name",
                "Cash Advance",
                "Remark",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className={`px-3 py-2 text-xs font-semibold text-[#5B6A7A] ${
                    heading === "Remark"
                      ? "w-[280px] min-w-[280px] max-w-[280px] whitespace-normal"
                      : "whitespace-nowrap"
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-b border-[#EDF1F6] last:border-0">
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{formatDate(entry.date)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px] font-medium">{entry.gr_challan_no || "-"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{entry.vehicle_number || "-"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{entry.fuel_qty ?? "-"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{formatAmount(entry.fuel_advance)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{entry.pump_name || "-"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-[13px]">{formatAmount(entry.cash_advance)}</td>
                <td className="w-[280px] min-w-[280px] max-w-[280px] whitespace-normal px-3 py-2 text-[13px] [overflow-wrap:anywhere]">
                  {entry.remark || "-"}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-center">
                  <button
                    type="button"
                    hidden={!canAccess("folio.edit")}
                    onClick={() => setEditingEntry(entry)}
                    aria-label={`Edit extra fuel and cash entry ${entry.gr_challan_no}`}
                    title="Edit"
                    className="inline-flex h-8 w-8 items-center justify-center rounded text-[#4D6178] hover:bg-[#E9EFF6] hover:text-[#0F2A47]"
                  >
                    <Pencil size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  const drawer = (
    <>
      <RightDrawer
        isOpen={mode === "view" && isOpen && folio !== null}
        onClose={onClose}
        title="Extra Fuel & Cash Details"
        width="w-full max-w-7xl"
      >
        {mode === "view" && folio && (
          <div className="space-y-3 p-3">
            {folioDetails}
            {loading ? (
              <div className="py-10 text-center text-sm text-[#5B6A7A]">Loading...</div>
            ) : loadError ? (
              <div className="py-8 text-center text-sm text-red-600">{loadError}</div>
            ) : (
              entriesView
            )}
          </div>
        )}
      </RightDrawer>
      <EditExtraFuelCashDrawer
        entry={editingEntry}
        onClose={closeEditDrawer}
        onSaved={handleEntrySaved}
      />
    </>
  );

  const entryModal =
    mode === "entry" && isOpen && folio
      ? createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-md bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D5DDE6] bg-white px-4 py-2.5">
          <h3 className="text-base font-semibold text-[#0F2A47]">
            {mode === "entry" ? "Extra Fuel & Cash Entry" : "Extra Fuel & Cash Details"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-gray-400 transition-colors hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3 p-3">
          {folioDetails}
          {loading ? (
            <div className="py-10 text-center text-sm text-[#5B6A7A]">Loading...</div>
          ) : loadError ? (
            <div className="py-8 text-center text-sm text-red-600">{loadError}</div>
          ) : (
            <>
              <section className="rounded-md border border-[#D5DDE6] p-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="shrink-0 text-sm font-semibold text-[#0F2A47]">
                    Select load entry <span className="text-red-500">*</span>
                  </h4>
                  <SearchableDropdown
                    options={tripOptions}
                    value={selectedTripOption}
                    onChange={(option) => {
                      const selectedValue = option?.value || "";
                      const trip = trips.find((entry) => String(entry.id) === selectedValue);
                      setSelectedTripID(selectedValue);
                      setGrChallanNo(trip?.gr_challan_no || "");
                      setVehicleNumber(trip?.vehicle_number || "");
                      setFuelQty(trip?.fuel_qty == null ? "" : String(trip.fuel_qty));
                    }}
                    placeholder="Select GR/Challan"
                    searchPlaceholder="Search GR/Challan..."
                    labelKey="value"
                    displayKey="label"
                    renderOptionIcon={(option) =>
                      option.value === CREATE_NEW_CHALLAN ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-blue-600 text-white">
                          <Plus size={12} />
                        </span>
                      ) : null
                    }
                    className="w-full sm:min-w-[240px] md:w-80"
                    buttonClassName="!h-9 !rounded !border-[#C5CFDB] !px-3 !text-[13px]"
                  />
                  {/* {trips.length === 0 && (
                    <p className="text-xs text-[#687787]">
                      This folio has no loading entries to select.
                    </p>
                  )} */}
                </div>
              </section>

              <section className="rounded-md border border-[#D5DDE6] p-2.5">
                <h4 className="mb-2 text-sm font-semibold text-[#0F2A47]">
                  Extra Fuel & Cash Details
                </h4>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <div>
                    <label className={labelClass}>
                      GR/Challan No
                      {isCreateNewChallan && <span className="text-red-500"> *</span>}
                    </label>
                    <input
                      type="text"
                      value={grChallanNo}
                      required={isCreateNewChallan}
                      disabled={!isCreateNewChallan}
                      ref={grChallanInputRef}
                      maxLength={100}
                      onChange={(event) => setGrChallanNo(event.target.value)}
                      placeholder="Enter GR/Challan No"
                      className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-[#6B7280]`}
                    />
                    {isCreateNewChallan && (
                      <p className="mt-1 text-xs text-[#687787]">
                        Enter the challan number for this new entry.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>
                      Date
                    </label>
                    <DatePicker
                      value={date ? new Date(`${date}T12:00:00`) : null}
                      onChange={(selected) =>
                        setDate(selected ? localDateValue(selected) : "")
                      }
                      className="!h-9 !rounded !px-3 !py-1 !text-[13px]"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Vehicle</label>
                    <input
                      type="text"
                      value={vehicleNumber}
                      onChange={(event) => setVehicleNumber(event.target.value)}
                      placeholder="Vehicle No"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Fuel Qty</label>
                    <input
                      type="number"
                      min="0"
                      step="0.001"
                      value={fuelQty}
                      onChange={(event) => setFuelQty(event.target.value)}
                      placeholder="Enter Fuel Qty"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Fuel Advance</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={fuelAdvance}
                      onChange={(event) => setFuelAdvance(event.target.value)}
                      placeholder="Enter Fuel Advance"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Pump Name</label>
                    <SearchableDropdown
                      options={pumpOptions}
                      value={selectedPump}
                      onChange={(option) => setPumpID(option?.value || "")}
                      placeholder="Select pump"
                      searchPlaceholder="Search pump..."
                      labelKey="value"
                      displayKey="label"
                      className="w-full"
                      menuClassName="!bottom-full !mt-0 mb-1"
                      buttonClassName="!h-9 !rounded !border-[#C5CFDB] !text-[13px]"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Cash Advance</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={cashAdvance}
                      onChange={(event) => setCashAdvance(event.target.value)}
                      placeholder="Enter Cash Advance"
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className={labelClass}>Remark</label>
                    <textarea
                      rows={2}
                      value={remark}
                      onChange={(event) => setRemark(event.target.value)}
                      placeholder="Enter Remark"
                      className={`${inputClass} !h-14 resize-none pt-2`}
                    />
                  </div>
                </div>
              </section>
              <div className="flex justify-end gap-3 border-t border-[#D5DDE6] pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="h-9 rounded border border-[#C5CFDB] px-4 text-sm font-medium text-[#0F2A47] hover:bg-[#F8FAFC] disabled:opacity-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving || !selectedTripID}
                  className="h-9 rounded bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Submit"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
      : null;

  return (
    <>
      {drawer}
      {entryModal}
    </>
  );
};

export default ExtraFuelCashModal;
