import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import CustomDatePicker from "@/components/ui/DatePicker";
import { SearchableDropdown } from "@/components/ui/SearchableDropdown";
import apiService from "@/services/api";
import type {
  ClientRateChartInput,
  ClientRateChartLookups,
  ClientRateChartOption,
  ClientRateChartRecord,
} from "@/types/client-rate-chart/types";

interface ClientRateChartModalProps {
  isOpen: boolean;
  entry: ClientRateChartRecord | null;
  lookups: ClientRateChartLookups;
  lookupsError: string;
  onClose: () => void;
  onSaved: () => void;
}

interface FormValues {
  from_date: string;
  to_date: string;
  client_id: string;
  product_id: string;
  loading_point_id: string;
  unloading_point_id: string;
  client_price: string;
}

interface DropdownOption {
  value: string;
  label: string;
}

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const parseDate = (value: string): Date | null => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const formatDate = (date: Date | null): string => {
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const initialForm = (): FormValues => ({
  from_date: today(),
  to_date: today(),
  client_id: "",
  product_id: "",
  loading_point_id: "",
  unloading_point_id: "",
  client_price: "",
});

const inputClass =
  "h-10 w-full rounded border border-[#C5CFDB] bg-white px-3 text-sm text-[#17222E] outline-none focus:border-[#0F2A47] focus:ring-2 focus:ring-[#0F2A47]/10 disabled:cursor-not-allowed disabled:bg-[#F1F4F8]";
const labelClass = "mb-1 block text-sm font-semibold text-[#3B4957]";
const dropdownClass = "!h-10 !rounded !border-[#C5CFDB] !px-3 !text-sm";

const toOptions = (options: ClientRateChartOption[]): DropdownOption[] =>
  options.map((option) => ({ value: String(option.id), label: option.name }));

const ClientRateChartModal: React.FC<ClientRateChartModalProps> = ({
  isOpen,
  entry,
  lookups,
  lookupsError,
  onClose,
  onSaved,
}) => {
  const [mounted, setMounted] = useState(false);
  const [values, setValues] = useState<FormValues>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    setValues(
      entry
        ? {
            from_date: entry.from_date.slice(0, 10),
            to_date: entry.to_date.slice(0, 10),
            client_id: String(entry.client_id),
            product_id: String(entry.product_id),
            loading_point_id: String(entry.loading_point_id),
            unloading_point_id: String(entry.unloading_point_id),
            client_price: String(entry.client_price),
          }
        : initialForm(),
    );
    setErrors({});
  }, [entry, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, saving]);

  if (!mounted || typeof document === "undefined" || !isOpen) return null;

  const options = {
    clients: toOptions(lookups.clients),
    products: toOptions(lookups.products),
    loading_points: toOptions(lookups.loading_points),
    unloading_points: toOptions(lookups.unloading_points),
  };
  const set = (key: keyof FormValues, value: string) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!values.from_date) nextErrors.from_date = "From date is required";
    if (!values.to_date) nextErrors.to_date = "To date is required";
    if (values.from_date && values.to_date && values.to_date < values.from_date) {
      nextErrors.to_date = "To date must be on or after from date";
    }
    if (!values.client_id) nextErrors.client_id = "Client is required";
    if (!values.product_id) nextErrors.product_id = "Product is required";
    if (!values.loading_point_id) nextErrors.loading_point_id = "Loading point is required";
    if (!values.unloading_point_id) nextErrors.unloading_point_id = "Unloading point is required";
    const price = Number(values.client_price);
    if (!values.client_price || !Number.isFinite(price) || price < 0) {
      nextErrors.client_price = "Enter a valid non-negative price";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete the required fields");
      return;
    }

    const payload: ClientRateChartInput = {
      from_date: values.from_date,
      to_date: values.to_date,
      client_id: Number(values.client_id),
      product_id: Number(values.product_id),
      loading_point_id: Number(values.loading_point_id),
      unloading_point_id: Number(values.unloading_point_id),
      client_price: values.client_price,
    };

    try {
      setSaving(true);
      if (entry) {
        await apiService.updateClientRateChart(entry.id, payload);
        toast.success("Client rate chart updated successfully");
      } else {
        await apiService.createClientRateChart(payload);
        toast.success("Client rate chart created successfully");
      }
      onClose();
      onSaved();
    } catch (error) {
      if (axios.isAxiosError<{ errors?: Record<string, string>; message?: string }>(error)) {
        if (error.response?.data?.errors) {
          setErrors((previous) => ({ ...previous, ...error.response?.data?.errors }));
        }
        toast.error(
          error.response?.data?.message ||
            `Failed to ${entry ? "update" : "create"} client rate chart`,
        );
      } else {
        console.error("Error saving client rate chart:", error);
        toast.error(`Failed to ${entry ? "update" : "create"} client rate chart`);
      }
    } finally {
      setSaving(false);
    }
  };

  const renderDropdown = (
    key: "client_id" | "product_id" | "loading_point_id" | "unloading_point_id",
    label: string,
    choices: DropdownOption[],
  ) => {
    const selected = choices.find((option) => option.value === values[key]) ?? null;
    return (
      <div className="min-w-0">
        <label className={labelClass}>
          {label} <span className="text-red-500">*</span>
        </label>
        <SearchableDropdown<DropdownOption>
          options={choices}
          value={selected}
          onChange={(option) => set(key, option?.value ?? "")}
          placeholder={`Select ${label.toLowerCase()}`}
          searchPlaceholder={`Search ${label.toLowerCase()}...`}
          labelKey="value"
          displayKey="label"
          disabled={saving || Boolean(lookupsError)}
          buttonClassName={dropdownClass}
        />
        {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}
      </div>
    );
  };

  const canSave =
    !saving &&
    !lookupsError &&
    lookups.clients.length > 0 &&
    lookups.products.length > 0 &&
    lookups.loading_points.length > 0 &&
    lookups.unloading_points.length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-rate-chart-modal-title"
        className="my-auto flex min-h-[30rem] w-full max-w-3xl flex-col rounded-md bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#D5DDE6] px-4 py-3">
          <h2
            id="client-rate-chart-modal-title"
            className="text-base font-semibold text-[#0F2A47]"
          >
            {entry ? "Edit Client Rate Chart" : "Create Client Rate Chart"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
          <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
            {lookupsError ? (
              <p className="sm:col-span-2 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {lookupsError}
              </p>
            ) : null}
            <div className="min-w-0">
              <label className={labelClass}>
                From <span className="text-red-500">*</span>
              </label>
              <CustomDatePicker
                value={parseDate(values.from_date)}
                onChange={(date) => set("from_date", formatDate(date))}
                disabled={saving}
                className={inputClass}
              />
              {errors.from_date && <p className="mt-1 text-xs text-red-600">{errors.from_date}</p>}
            </div>
            <div className="min-w-0">
              <label className={labelClass}>
                To <span className="text-red-500">*</span>
              </label>
              <CustomDatePicker
                value={parseDate(values.to_date)}
                onChange={(date) => set("to_date", formatDate(date))}
                disabled={saving}
                minDate={parseDate(values.from_date) ?? undefined}
                className={inputClass}
              />
              {errors.to_date && <p className="mt-1 text-xs text-red-600">{errors.to_date}</p>}
            </div>
            {renderDropdown("client_id", "Client", options.clients)}
            {renderDropdown("product_id", "Product", options.products)}
            {renderDropdown("loading_point_id", "Loading Point", options.loading_points)}
            {renderDropdown("unloading_point_id", "Unloading Point", options.unloading_points)}
            <div className="min-w-0">
              <label className={labelClass}>
                Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                disabled={saving}
                value={values.client_price}
                onChange={(event) => set("client_price", event.target.value)}
                placeholder="Enter client price"
                className={inputClass}
              />
              {errors.client_price && (
                <p className="mt-1 text-xs text-red-600">{errors.client_price}</p>
              )}
            </div>
          </div>

          <div className="mt-auto flex justify-end gap-3 border-t border-[#D5DDE6] px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-9 rounded border border-[#C5CFDB] px-4 text-sm font-medium text-[#0F2A47] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="h-9 rounded bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : entry ? "Update" : "Submit"}
            </button>
          </div>
        </form>
      </section>
    </div>,
    document.body,
  );
};

export default ClientRateChartModal;
