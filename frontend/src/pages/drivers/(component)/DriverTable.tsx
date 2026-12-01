import { User, Eye, Pencil, Trash2, FileText } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";
import PermissionGate from "@/components/PermissionGate";
import { DriverRecord } from "@/types/drivers/types";

interface DriverTableProps {
  drivers: DriverRecord[];
  loading: boolean;
  onView: (driver: DriverRecord) => void;
  onEdit: (driver: DriverRecord) => void;
  onDelete: (driver: DriverRecord) => void;
  onDocuments: (driver: DriverRecord) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const thBase =
  "bg-slate-200 text-gray-500 text-left px-4 py-3.5 text-xs font-semibold tracking-[0.07em] uppercase whitespace-nowrap";
const tdBase =
  "px-4 py-3 border-b border-[#E6EBF1] text-[13px] font-medium text-gray-800 whitespace-nowrap";

const DriverTable: React.FC<DriverTableProps> = ({
  drivers,
  loading,
  onView,
  onEdit,
  onDelete,
  onDocuments,
}) => {
  const actions = (driver: DriverRecord): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "driver.view",
      onClick: () => onView(driver),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "driver.edit",
      onClick: () => onEdit(driver),
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "driver.delete",
      danger: true,
      onClick: () => onDelete(driver),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th scope="col" className={`${thBase} pr-6`}>
              Action
            </th>
            <th scope="col" className={thBase}>
              Driver Name
            </th>
            <th scope="col" className={thBase}>
              Phone Number
            </th>
            <th scope="col" className={thBase}>
              Experience
            </th>
            <th scope="col" className={thBase}>
              Licence Number
            </th>
            <th scope="col" className={thBase}>
              Created
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading drivers...
              </td>
            </tr>
          ) : drivers.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center">
                <User className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No drivers found</p>
              </td>
            </tr>
          ) : (
            drivers.map((driver, index) => (
              <tr
                key={driver.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={`${tdBase} pr-6`}>
                  <div className="flex items-center gap-2">
                    <ActionMenu items={actions(driver)} buttonLabel="Driver actions" />
                    <PermissionGate permission="driver.view">
                      <button
                        type="button"
                        onClick={() => onDocuments(driver)}
                        aria-label={`View documents for ${driver.driver_name}`}
                        title="View documents"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200/70 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      >
                        <FileText size={15} />
                      </button>
                    </PermissionGate>
                  </div>
                </td>
                <td className={`${tdBase} font-semibold text-[#0F2A47]`}>
                  <span
                    className="capitalize cursor-pointer hover:underline"
                    onClick={() => onView(driver)}
                  >
                    {driver.driver_name}
                  </span>
                </td>
                <td className={`${tdBase} !text-blue-600`}>
                  {driver.phone_number || "-"}
                </td>
                <td className={tdBase}>
                  <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-50 text-green-700">
                    {driver.experience_years != null
                      ? `${driver.experience_years} yrs`
                      : "-"}
                  </span>
                </td>
                <td className={`${tdBase} uppercase`}>
                  {driver.licence_number || "-"}
                </td>
                <td className={tdBase}>{formatDate(driver.created_at)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DriverTable;
