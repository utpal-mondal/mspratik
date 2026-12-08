import { Eye, LineChart, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { type ActionMenuItem } from "@/components/ui/ActionMenu";
import type { ClientRateChartRecord } from "@/types/client-rate-chart/types";

interface ClientRateChartTableProps {
  entries: ClientRateChartRecord[];
  loading: boolean;
  onView: (entry: ClientRateChartRecord) => void;
  onEdit: (entry: ClientRateChartRecord) => void;
  onDelete: (entry: ClientRateChartRecord) => void;
}

const formatDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
};

const formatAmount = (value: number | string) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "-";
};

const thClass =
  "whitespace-nowrap bg-slate-200 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.07em] text-gray-500";
const tdClass =
  "whitespace-nowrap border-b border-[#E6EBF1] px-4 py-3 text-[13px] font-medium text-gray-800";

const ClientRateChartTable: React.FC<ClientRateChartTableProps> = ({
  entries,
  loading,
  onView,
  onEdit,
  onDelete,
}) => {
  const actions = (entry: ClientRateChartRecord): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "client-rate-chart.view",
      onClick: () => onView(entry),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "client-rate-chart.edit",
      onClick: () => onEdit(entry),
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "client-rate-chart.delete",
      danger: true,
      onClick: () => onDelete(entry),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th scope="col" className={thClass}>Action</th>
            <th scope="col" className={thClass}>From</th>
            <th scope="col" className={thClass}>To</th>
            <th scope="col" className={thClass}>Client</th>
            <th scope="col" className={thClass}>Product</th>
            <th scope="col" className={thClass}>Loading Point</th>
            <th scope="col" className={thClass}>Unloading Point</th>
            <th scope="col" className={thClass}>Price</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={8} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading client rate charts...
              </td>
            </tr>
          ) : entries.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-6 py-12 text-center">
                <LineChart className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No client rate charts found</p>
              </td>
            </tr>
          ) : (
            entries.map((entry, index) => (
              <tr
                key={entry.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={tdClass}>
                  <ActionMenu
                    items={actions(entry)}
                    buttonLabel="Client rate chart actions"
                  />
                </td>
                <td className={tdClass}>{formatDate(entry.from_date)}</td>
                <td className={tdClass}>{formatDate(entry.to_date)}</td>
                <td className={`${tdClass} font-semibold text-[#0F2A47]`}>
                  <button
                    type="button"
                    onClick={() => onView(entry)}
                    className="cursor-pointer capitalize hover:underline"
                  >
                    {entry.client?.client_name || "-"}
                  </button>
                </td>
                <td className={tdClass}>{entry.product?.name || "-"}</td>
                <td className={tdClass}>{entry.loading_point?.name || "-"}</td>
                <td className={tdClass}>{entry.unloading_point?.name || "-"}</td>
                <td className={`${tdClass} !text-blue-600`}>
                  {formatAmount(entry.client_price)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClientRateChartTable;
