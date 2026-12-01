import { Briefcase, Eye, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";
import { BrokerRecord } from "@/types/brokers/types";

interface BrokerTableProps {
  brokers: BrokerRecord[];
  loading: boolean;
  onView: (broker: BrokerRecord) => void;
  onDelete: (broker: BrokerRecord) => void;
}

const formatAmount = (value?: string) => {
  if (value === undefined || value === null || value === "") return "-";
  const num = Number(value);
  if (isNaN(num)) return value;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const thBase =
  "bg-slate-200 text-gray-500 text-left px-4 py-3.5 text-xs font-semibold tracking-[0.07em] uppercase whitespace-nowrap";
const tdBase =
  "px-4 py-3 border-b border-[#E6EBF1] text-[13px] font-medium text-gray-800 whitespace-nowrap";

const BrokerTable: React.FC<BrokerTableProps> = ({
  brokers,
  loading,
  onView,
  onDelete,
}) => {
  const actions = (broker: BrokerRecord): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "broker.view",
      onClick: () => onView(broker),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "broker.edit",
      href: `/broker/update?id=${broker.id}`,
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "broker.delete",
      danger: true,
      onClick: () => onDelete(broker),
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
              Name
            </th>
            <th scope="col" className={thBase}>
              Contact No
            </th>
            <th scope="col" className={thBase}>
              Email ID
            </th>
            <th scope="col" className={thBase}>
              Contact Person Name
            </th>
            <th scope="col" className={thBase}>
              Previous Due
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading brokers...
              </td>
            </tr>
          ) : brokers.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center">
                <Briefcase className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No brokers found</p>
              </td>
            </tr>
          ) : (
            brokers.map((broker, index) => (
              <tr
                key={broker.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={`${tdBase} pr-6`}>
                  <ActionMenu items={actions(broker)} buttonLabel="Broker actions" />
                </td>
                <td className={`${tdBase} font-semibold text-[#0F2A47]`}>
                  <span
                    className="capitalize cursor-pointer hover:underline"
                    onClick={() => onView(broker)}
                  >
                    {broker.broker_name}
                  </span>
                </td>
                <td className={`${tdBase} !text-blue-600`}>{broker.contact_no || "-"}</td>
                <td className={tdBase}>{broker.email_id || "-"}</td>
                <td className={`${tdBase} capitalize`}>
                  {broker.contact_person || "-"}
                </td>
                <td className={`${tdBase} !text-blue-600`}>
                  {formatAmount(broker.previous_due)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default BrokerTable;
