import { Radio, Eye, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { type ActionMenuItem } from "@/components/ui/ActionMenu";
import type { GPSData } from "@/lib/api";

interface GPSTableProps {
  records: GPSData[];
  loading: boolean;
  onView: (record: GPSData) => void;
  onEdit: (record: GPSData) => void;
  onDelete: (record: GPSData) => void;
}

const thClass =
  "whitespace-nowrap bg-slate-200 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.07em] text-gray-500";
const tdClass = "whitespace-nowrap border-b border-[#E6EBF1] px-4 py-3 text-[13px] font-medium text-gray-800";

const formatDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const GPSTable: React.FC<GPSTableProps> = ({
  records,
  loading,
  onView,
  onEdit,
  onDelete,
}) => {
  const getActions = (record: GPSData): ActionMenuItem[] => [
    { label: "View", icon: Eye, permission: "gps.view", onClick: () => onView(record) },
    { label: "Edit", icon: Pencil, permission: "gps.edit", onClick: () => onEdit(record) },
    {
      label: "Delete",
      icon: Trash2,
      permission: "gps.delete",
      danger: true,
      onClick: () => onDelete(record),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th className={thClass}>Action</th>
            <th className={thClass}>GPS ID</th>
            <th className={thClass}>Activation Date</th>
            <th className={thClass}>Vendor</th>
            <th className={thClass}>Status</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading GPS records...
              </td>
            </tr>
          ) : records.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center">
                <Radio className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No GPS records found</p>
              </td>
            </tr>
          ) : (
            records.map((record, index) => (
              <tr
                key={record.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={tdClass}>
                  <ActionMenu
                    items={getActions(record)}
                    buttonLabel={`GPS actions for ${record.gps_id}`}
                  />
                </td>
                <td className={`${tdClass} font-semibold text-[#0F2A47]`}>
                  <button
                    type="button"
                    onClick={() => onView(record)}
                    className="capitalize hover:underline"
                  >
                    {record.gps_id}
                  </button>
                </td>
                <td className={tdClass}>{formatDate(record.activation_date)}</td>
                <td className={tdClass}>{record.vendor || "-"}</td>
                <td className={tdClass}>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      record.status === 1
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {record.status === 1 ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default GPSTable;
