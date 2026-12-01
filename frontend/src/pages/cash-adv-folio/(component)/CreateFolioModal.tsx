import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { SearchableDropdown } from "@/components/ui/SearchableDropdown";
import CustomDatePicker from "@/components/ui/DatePicker";
import { folioApi, type FolioBranch, type FolioData } from "@/lib/api";

interface Option {
  value: string;
  label: string;
}

export interface FolioFormValues {
  branchId: number;
  folioNo: string;
  folioNumberToken: string;
  amount: string;
  bankPayment: string;
  date: string;
  remark: string;
  folioType: "Normal" | "Other";
}

interface CreateFolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (values: FolioFormValues, folioId?: number) => Promise<void>;
  branches: FolioBranch[];
  folio: FolioData | null;
}

const FOLIO_TYPE_OPTIONS: Option[] = [
  { value: "Normal", label: "Normal" },
  { value: "Other", label: "Other" },
];

const localDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseLocalDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

const createFolioNumber = (date: string, number: string) =>
  `FOL-${date.replace(/-/g, "")}-${number}`;

const initialValues = (): FolioFormValues => ({
  branchId: 0,
  folioNo: "",
  folioNumberToken: "",
  amount: "",
  bankPayment: "",
  date: localDateValue(new Date()),
  remark: "",
  folioType: "Normal",
});

const inputClass =
  "h-9 w-full rounded border border-[#C5CFDB] bg-white px-3 text-[13px] text-[#17222E] outline-none transition focus:border-[#0F2A47] focus:ring-2 focus:ring-[#0F2A47]/10";
const labelClass = "mb-1 block text-[13px] font-semibold text-[#3B4957]";
const dropdownButtonClass = "!h-9 !rounded !border-[#C5CFDB] !text-[13px]";

const CreateFolioModal: React.FC<CreateFolioModalProps> = ({
  isOpen,
  onClose,
  onSave,
  branches,
  folio,
}) => {
  const [mounted, setMounted] = useState(false);
  const [values, setValues] = useState<FolioFormValues>(initialValues);
  const [date, setDate] = useState<Date | null>(() => new Date());
  const [folioNumber, setFolioNumber] = useState("");
  const [loadingFolioNo, setLoadingFolioNo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const reservationRequestId = useRef(0);

  const reserveRandomNumber = useCallback(async (dateValue: string) => {
    const requestId = ++reservationRequestId.current;
    setLoadingFolioNo(true);
    setFolioNumber("");
    setValues((previous) => ({ ...previous, folioNumberToken: "" }));

    try {
      const response = await folioApi.getNextFolioNumber(dateValue);
      const folioNo = response?.data?.folio_no;
      const token = response?.data?.reservation_token;
      const expectedDate = dateValue.replace(/-/g, "");
      if (
        typeof folioNo !== "string" ||
        folioNo !== `FOL-${expectedDate}-${folioNo.slice(-6)}` ||
        !/^FOL-[0-9]{8}-[1-9][0-9]{5}$/.test(folioNo) ||
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/i.test(token)
      ) {
        throw new Error("A valid reserved folio number was not returned");
      }
      if (requestId === reservationRequestId.current) {
        setFolioNumber(folioNo.slice(-6));
        setValues((previous) => ({ ...previous, folioNumberToken: token }));
      }
    } catch (error) {
      if (requestId === reservationRequestId.current) {
        console.error("Error reserving random folio number:", error);
        toast.error("Failed to reserve folio number. Enter one manually.");
      }
    } finally {
      if (requestId === reservationRequestId.current) setLoadingFolioNo(false);
    }
  }, []);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    if (folio) {
      const currentDate = parseLocalDate(folio.date);
      setValues({
        branchId: folio.branch_id,
        folioNo: folio.folio_no,
        folioNumberToken: "",
        amount: folio.amount == null ? "" : String(folio.amount),
        bankPayment:
          folio.bank_payment == null ? "" : String(folio.bank_payment),
        date: localDateValue(currentDate),
        remark: folio.remark || "",
        folioType: folio.folio_type,
      });
      setDate(currentDate);
      setFolioNumber(folio.folio_no.match(/-([0-9]{6})$/)?.[1] || "");
      setLoadingFolioNo(false);
      setFieldErrors({});
      return () => {
        reservationRequestId.current += 1;
      };
    }

    const now = new Date();
    const dateValue = localDateValue(now);
    setValues({ ...initialValues(), date: dateValue });
    setDate(now);
    setFieldErrors({});
    void reserveRandomNumber(dateValue);
    return () => {
      reservationRequestId.current += 1;
    };
  }, [folio, isOpen, reserveRandomNumber]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose, saving]);

  if (!mounted || typeof document === "undefined" || !isOpen) return null;

  const branchOptions: Option[] = branches.map((branch) => ({
    value: String(branch.id),
    label: branch.name,
  }));
  const selectedBranch =
    branchOptions.find((option) => option.value === String(values.branchId)) || null;
  const selectedFolioType =
    FOLIO_TYPE_OPTIONS.find((option) => option.value === values.folioType) || null;

  const set = <K extends keyof FolioFormValues>(
    key: K,
    value: FolioFormValues[K],
  ) => setValues((previous) => ({ ...previous, [key]: value }));

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    if (!values.branchId) errors.branchId = "Branch is required";
    if (!/^[1-9][0-9]{5}$/.test(folioNumber)) {
      errors.folioNo = "Enter a 6-digit number that does not start with zero";
    }
    if (!values.date) errors.date = "Date is required";
    if (!values.folioType) errors.folioType = "Folio type is required";
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error("Please fill the required fields");
      return;
    }

    try {
      setSaving(true);
      await onSave(
        {
          ...values,
          folioNo: createFolioNumber(values.date, folioNumber),
        },
        folio?.id,
      );
    } catch (error) {
      if (axios.isAxiosError<{ errors?: Record<string, string>; message?: string }>(error)) {
        const responseErrors = error.response?.data?.errors;
        if (responseErrors?.folio_no) {
          setFieldErrors((previous) => ({
            ...previous,
            folioNo: responseErrors.folio_no,
          }));
        }
        if (!error.response || error.response.status >= 500) {
          console.error(`Error ${folio ? "updating" : "creating"} folio:`, error);
        }
        toast.error(
          responseErrors?.folio_no ||
            error.response?.data?.message ||
            `Failed to ${folio ? "update" : "create"} folio`,
        );
      } else {
        console.error(`Error ${folio ? "updating" : "creating"} folio:`, error);
        toast.error(`Failed to ${folio ? "update" : "create"} folio`);
      }
    } finally {
      setSaving(false);
    }
  };

  const canSave =
    !saving &&
    !loadingFolioNo &&
    values.branchId > 0 &&
    /^[1-9][0-9]{5}$/.test(folioNumber) &&
    values.date !== "";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl rounded-md bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D5DDE6] px-4 py-3">
          <h3 className="text-base font-semibold text-[#0F2A47]">
            {folio ? "Edit Folio" : "Create Folio"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 transition-colors hover:text-gray-600"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-6">
          <div className="min-w-0 md:col-span-2">
            <label className={labelClass}>Branch <span className="text-red-500">*</span></label>
            <SearchableDropdown
              options={branchOptions}
              value={selectedBranch}
              onChange={(option) => {
                const branch = branches.find(
                  (item) => String(item.id) === option?.value,
                );
                const branchHeadRemark = branch
                  ? `Branch Head: ${branch.head}${branch.phone_number ? `, Contact : ${branch.phone_number}` : ""}`
                  : "";
                setValues((previous) => ({
                  ...previous,
                  branchId: branch?.id || 0,
                  remark: branchHeadRemark,
                }));
                setFieldErrors((previous) => ({ ...previous, branchId: "" }));
              }}
              placeholder="Select branch"
              searchPlaceholder="Search branch..."
              labelKey="value"
              displayKey="label"
              className="w-full"
              buttonClassName={dropdownButtonClass}
            />
            {branches.length === 0 ? (
              <span className="mt-1 block text-xs text-red-600">
                No branch is present. Please create a branch first.
              </span>
            ) : (
              fieldErrors.branchId && (
                <span className="mt-1 block text-xs text-red-600">{fieldErrors.branchId}</span>
              )
            )}
          </div>

          <div className="min-w-0 md:col-span-4">
            <label className={labelClass}>Folio No <span className="text-red-500">*</span></label>
            <div className="flex min-w-0 flex-nowrap items-center gap-2">
              <input
                type="text"
                value="FOL"
                disabled
                aria-label="Folio number prefix"
                className={`${inputClass} !w-16 shrink-0 cursor-not-allowed bg-[#F1F4F8] text-center font-semibold`}
              />
              <span className="shrink-0 text-sm font-semibold text-[#5B6A7A]">-</span>
              <div className="min-w-0 flex-1">
                <CustomDatePicker
                  value={date}
                  disabled={!!folio}
                  onChange={(selected) => {
                    const dateValue = selected ? localDateValue(selected) : "";
                    setDate(selected);
                    setValues((previous) => ({
                      ...previous,
                      date: dateValue,
                      folioNumberToken: "",
                    }));
                    setFieldErrors((previous) => ({
                      ...previous,
                      date: "",
                      folioNo: "",
                    }));
                    if (selected && !folio) {
                      void reserveRandomNumber(dateValue);
                    } else if (!selected && !folio) {
                      reservationRequestId.current += 1;
                      setLoadingFolioNo(false);
                      setFolioNumber("");
                    }
                  }}
                  placeholder="DD/MM/YYYY"
                  className="!h-9 !w-full !px-3 !py-0 !text-[13px] !border-[#C5CFDB]"
                />
              </div>
              <span className="shrink-0 text-sm font-semibold text-[#5B6A7A]">-</span>
              <input
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                disabled={!!folio || loadingFolioNo}
                value={loadingFolioNo ? "Generating..." : folioNumber}
                onChange={(event) => {
                  const number = event.target.value;
                  if (!/^[0-9]*$/.test(number) || number.length > 6) return;
                  setFolioNumber(number);
                  setValues((previous) => ({ ...previous, folioNumberToken: "" }));
                  setFieldErrors((previous) => ({ ...previous, folioNo: "" }));
                }}
                placeholder="125673"
                aria-label="Folio number"
                className={`${inputClass} !w-32 shrink-0 disabled:cursor-not-allowed disabled:bg-[#F1F4F8]`}
              />
            </div>
            {fieldErrors.folioNo && (
              <span className="mt-1 block text-xs text-red-600">{fieldErrors.folioNo}</span>
            )}
            {fieldErrors.date && (
              <span className="mt-1 block text-xs text-red-600">{fieldErrors.date}</span>
            )}
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Folio Type <span className="text-red-500">*</span></label>
            <SearchableDropdown
              options={FOLIO_TYPE_OPTIONS}
              value={selectedFolioType}
              onChange={(option) => {
                if (option?.value === "Normal" || option?.value === "Other") {
                  set("folioType", option.value);
                }
                setFieldErrors((previous) => ({ ...previous, folioType: "" }));
              }}
              placeholder="Select type"
              searchPlaceholder="Search type..."
              labelKey="value"
              displayKey="label"
              className="w-full"
              buttonClassName={dropdownButtonClass}
            />
            {fieldErrors.folioType && (
              <span className="mt-1 block text-xs text-red-600">{fieldErrors.folioType}</span>
            )}
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Amount</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={values.amount}
              onChange={(event) => set("amount", event.target.value)}
              placeholder="Enter Amount"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Bank Payment</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={values.bankPayment}
              onChange={(event) => set("bankPayment", event.target.value)}
              placeholder="Bank Payment"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-6">
            <label className={labelClass}>Remark</label>
            <textarea
              rows={3}
              value={values.remark}
              onChange={(event) => set("remark", event.target.value)}
              placeholder="Enter Remark"
              className={`${inputClass} !h-20 resize-y py-2`}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-[#D5DDE6] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-9 rounded border border-[#C5CFDB] bg-white px-4 text-sm font-medium text-[#0F2A47] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={!canSave}
            className="h-9 rounded bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : folio ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CreateFolioModal;
