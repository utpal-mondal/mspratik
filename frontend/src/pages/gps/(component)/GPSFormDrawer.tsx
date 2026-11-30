import { useEffect, useState } from "react";
import axios from "axios";
import { Radio, Save } from "lucide-react";
import { toast } from "react-toastify";
import RightDrawer from "@/components/ui/RightDrawer";
import DatePicker from "@/components/ui/DatePicker";
import { gpsApi, type GPSData, type GPSInput } from "@/lib/api";

interface GPSFormDrawerProps {
  isOpen: boolean;
  record: GPSData | null;
  onClose: () => void;
  onSaved: () => void;
}

const emptyForm: GPSInput = {
  gps_id: "",
  activation_date: "",
  vendor: "",
};

const toDateString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const parseDateString = (value: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

const GPSFormDrawer: React.FC<GPSFormDrawerProps> = ({
  isOpen,
  record,
  onClose,
  onSaved,
}) => {
  const [form, setForm] = useState<GPSInput>({ ...emptyForm });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(
      record
        ? {
            gps_id: record.gps_id,
            activation_date: record.activation_date.slice(0, 10),
            vendor: record.vendor || "",
          }
        : { ...emptyForm, activation_date: toDateString(new Date()) },
    );
    setErrors({});
  }, [isOpen, record]);

  const handleChange = (field: keyof GPSInput, value: string) => {
    const nextValue =
      field === "gps_id" ? value.replace(/\D/g, "") : value;
    setForm((previous) => ({ ...previous, [field]: nextValue }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const fieldErrors: Record<string, string> = {};
    if (!form.gps_id.trim()) fieldErrors.gps_id = "GPS ID is required";
    else if (!/^[0-9]+$/.test(form.gps_id.trim())) {
      fieldErrors.gps_id = "GPS ID must contain numbers only";
    }
    if (!parseDateString(form.activation_date)) {
      fieldErrors.activation_date = "Activation date is required";
    }
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      toast.error("Please fill the required fields");
      return;
    }

    try {
      setSaving(true);
      const input: GPSInput = {
        gps_id: form.gps_id.trim(),
        activation_date: form.activation_date,
        vendor: form.vendor.trim(),
      };
      if (record) {
        await gpsApi.updateGPS(record.id, input);
        toast.success("GPS record updated successfully");
      } else {
        await gpsApi.createGPS(input);
        toast.success("GPS record created successfully");
      }
      onSaved();
    } catch (error) {
      console.error("Error saving GPS record:", error);
      if (axios.isAxiosError<{ errors?: Record<string, string>; message?: string }>(error)) {
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors);
        }
        toast.error(
          error.response?.data?.message ||
            `Failed to ${record ? "update" : "create"} GPS record`,
        );
      } else {
        toast.error(`Failed to ${record ? "update" : "create"} GPS record`);
      }
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500";

  return (
    <RightDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={record ? "Edit" : "Add"}
      width="w-full max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 p-4">
        <div className="border-b border-gray-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Radio size={16} className="text-blue-600" />
            GPS Information
          </h2>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">
            GPS ID <span className="text-red-500">*</span>
          </span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={form.gps_id}
            onChange={(event) => handleChange("gps_id", event.target.value)}
            maxLength={100}
            required
            placeholder="Enter GPS ID"
            className={fieldClass}
          />
          {errors.gps_id && <span className="mt-1 block text-xs text-red-600">{errors.gps_id}</span>}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">
            Activation Date <span className="text-red-500">*</span>
          </span>
          <DatePicker
            id="gps-activation-date"
            ariaLabel="Activation date"
            value={parseDateString(form.activation_date)}
            onChange={(date) =>
              handleChange("activation_date", date ? toDateString(date) : "")
            }
            className={fieldClass}
          />
          {errors.activation_date && (
            <span className="mt-1 block text-xs text-red-600">{errors.activation_date}</span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">Vendor</span>
          <input
            type="text"
            value={form.vendor}
            onChange={(event) => handleChange("vendor", event.target.value)}
            maxLength={100}
            placeholder="Enter vendor"
            className={fieldClass}
          />
          {errors.vendor && <span className="mt-1 block text-xs text-red-600">{errors.vendor}</span>}
        </label>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : record ? "Update" : "Submit"}
          </button>
        </div>
      </form>
    </RightDrawer>
  );
};

export default GPSFormDrawer;
