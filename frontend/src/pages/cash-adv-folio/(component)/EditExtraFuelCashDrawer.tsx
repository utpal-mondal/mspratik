import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import DatePicker from "@/components/ui/DatePicker";
import RightDrawer from "@/components/ui/RightDrawer";
import { SearchableDropdown } from "@/components/ui/SearchableDropdown";
import usePermission from "@/hook/usePermission";
import {
  extraFuelCashApi,
  getApiErrorMessage,
  tripApi,
  type ExtraFuelCashEntry,
} from "@/lib/api";
import type { TripLookup, TripLookups } from "@/features/loading-entry/types";

interface EditExtraFuelCashDrawerProps {
  entry: ExtraFuelCashEntry | null;
  onClose: () => void;
  onSaved: (entry: ExtraFuelCashEntry) => void;
}

const localDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const numberValue = (value: string) => {
  if (!value.trim()) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error("Values must be non-negative numbers");
  }
  return number;
};

const inputClass =
  "h-9 w-full rounded border border-[#C5CFDB] bg-white px-3 text-[13px] text-[#17222E] outline-none transition focus:border-[#0F2A47] focus:ring-2 focus:ring-[#0F2A47]/10";
const labelClass = "mb-0.5 block text-[13px] font-semibold text-[#5B6A7A]";

const EditExtraFuelCashDrawer: React.FC<EditExtraFuelCashDrawerProps> = ({
  entry,
  onClose,
  onSaved,
}) => {
  const { canAccess } = usePermission();
  const [pumps, setPumps] = useState<TripLookup[]>([]);
  const [loadingPumps, setLoadingPumps] = useState(false);
  const [pumpError, setPumpError] = useState("");
  const [saving, setSaving] = useState(false);
  const [grChallanNo, setGrChallanNo] = useState("");
  const [date, setDate] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [fuelQty, setFuelQty] = useState("");
  const [fuelAdvance, setFuelAdvance] = useState("");
  const [pumpID, setPumpID] = useState("");
  const [cashAdvance, setCashAdvance] = useState("");
  const [remark, setRemark] = useState("");

  useEffect(() => {
    if (!entry) return;
    setGrChallanNo(entry.gr_challan_no || "");
    setDate(entry.date.slice(0, 10));
    setVehicleNumber(entry.vehicle_number || "");
    setFuelQty(entry.fuel_qty == null ? "" : String(entry.fuel_qty));
    setFuelAdvance(entry.fuel_advance == null ? "" : String(entry.fuel_advance));
    setPumpID(entry.pump_id == null ? "" : String(entry.pump_id));
    setCashAdvance(entry.cash_advance == null ? "" : String(entry.cash_advance));
    setRemark(entry.remark || "");
    setPumpError("");
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    let active = true;
    setLoadingPumps(true);
    const loadPumps = async () => {
      try {
        const response = await tripApi.getLookups();
        const lookups = response?.data as TripLookups | undefined;
        if (!Array.isArray(lookups?.pumps)) {
          throw new Error("Pump options were not returned");
        }
        if (active) setPumps(lookups.pumps);
      } catch (error) {
        console.error("Error loading pumps for extra fuel/cash edit:", error);
        if (active) {
          setPumpError(getApiErrorMessage(error, "Unable to load pump options."));
        }
      } finally {
        if (active) setLoadingPumps(false);
      }
    };
    void loadPumps();
    return () => {
      active = false;
    };
  }, [entry?.id]);

  const pumpOptions = pumps.map((pump) => ({
    value: String(pump.id),
    label: pump.name,
  }));
  const selectedPump =
    pumpOptions.find((option) => option.value === pumpID) || null;

  const handleSave = async () => {
    if (!entry) return;
    if (entry.trip_id == null && !grChallanNo.trim()) {
      toast.error("GR/Challan No is required when no challan is selected");
      return;
    }

    try {
      const fuelQtyValue = numberValue(fuelQty);
      const fuelAdvanceValue = numberValue(fuelAdvance);
      const cashAdvanceValue = numberValue(cashAdvance);
      const input = {
        trip_id: entry.trip_id,
        gr_challan_no: grChallanNo,
        date: date || localDateValue(new Date()),
        vehicle_number: vehicleNumber,
        fuel_qty: fuelQtyValue,
        fuel_advance: fuelAdvanceValue,
        pump_id: pumpID ? Number(pumpID) : null,
        cash_advance: cashAdvanceValue,
        remark,
      };

      setSaving(true);
      await extraFuelCashApi.updateEntry(entry.folio_id, entry.id, input);
      const savedEntry: ExtraFuelCashEntry = {
        ...entry,
        ...input,
        pump_name:
          pumpOptions.find((option) => option.value === input.pump_id?.toString())
            ?.label ||
          (entry.pump_id === input.pump_id ? entry.pump_name : ""),
      };
      onSaved(savedEntry);
      toast.success("Extra fuel and cash entry updated");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : getApiErrorMessage(error, "Failed to update extra fuel and cash entry"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <RightDrawer
      isOpen={entry !== null}
      onClose={onClose}
      title="Edit Extra Fuel & Cash"
      width="w-full max-w-3xl"
    >
      {entry && (
        <div className="space-y-3 p-4">
          <section className="rounded-md border border-[#D5DDE6] p-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="edit-extra-gr-challan">
                  GR/Challan No
                </label>
                <input
                  id="edit-extra-gr-challan"
                  type="text"
                  value={grChallanNo}
                  readOnly
                  maxLength={100}
                  className={`${inputClass} cursor-not-allowed bg-gray-100 text-[#6B7280]`}
                />
              </div>
              <div>
                <label className={labelClass}>Entry Date</label>
                <DatePicker
                  value={date ? new Date(`${date}T12:00:00`) : null}
                  onChange={(selected) =>
                    setDate(selected ? localDateValue(selected) : "")
                  }
                  className="!h-9 !rounded !px-3 !py-1 !text-[13px]"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-extra-vehicle">
                  Vehicle No
                </label>
                <input
                  id="edit-extra-vehicle"
                  type="text"
                  value={vehicleNumber}
                  readOnly
                  maxLength={30}
                  className={`${inputClass} cursor-not-allowed bg-gray-100 text-[#6B7280]`}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-extra-fuel-qty">
                  Fuel Qty
                </label>
                <input
                  id="edit-extra-fuel-qty"
                  type="number"
                  min="0"
                  step="0.001"
                  value={fuelQty}
                  onChange={(event) => setFuelQty(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-extra-fuel-advance">
                  Fuel Advance
                </label>
                <input
                  id="edit-extra-fuel-advance"
                  type="number"
                  min="0"
                  step="0.01"
                  value={fuelAdvance}
                  onChange={(event) => setFuelAdvance(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pump Name</label>
                <SearchableDropdown
                  options={pumpOptions}
                  value={selectedPump}
                  onChange={(option) => setPumpID(option?.value || "")}
                  placeholder={loadingPumps ? "Loading pumps..." : "Select pump"}
                  searchPlaceholder="Search pump..."
                  labelKey="value"
                  displayKey="label"
                  className="w-full"
                  buttonClassName="!h-9 !rounded !border-[#C5CFDB] !text-[13px]"
                />
                {pumpError && (
                  <p className="mt-1 text-xs text-red-600">{pumpError}</p>
                )}
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-extra-cash-advance">
                  Cash Advance
                </label>
                <input
                  id="edit-extra-cash-advance"
                  type="number"
                  min="0"
                  step="0.01"
                  value={cashAdvance}
                  onChange={(event) => setCashAdvance(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="edit-extra-remark">
                  Remark
                </label>
                <textarea
                  id="edit-extra-remark"
                  rows={3}
                  value={remark}
                  onChange={(event) => setRemark(event.target.value)}
                  className={`${inputClass} !h-20 resize-none pt-2`}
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
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !canAccess("folio.edit")}
              className="h-9 rounded bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </RightDrawer>
  );
};

export default EditExtraFuelCashDrawer;
