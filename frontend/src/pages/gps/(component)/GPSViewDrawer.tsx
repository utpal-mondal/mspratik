import RightDrawer from "@/components/ui/RightDrawer";
import type { GPSData } from "@/lib/api";

interface GPSViewDrawerProps {
  record: GPSData | null;
  onClose: () => void;
  onEdit: (record: GPSData) => void;
}

const formatDate = (value: string, withTime = false) => {
  const date = new Date(withTime ? value : `${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "-";
  return withTime
    ? date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const Detail = ({
  label,
  value,
  valueClassName = "text-[#17222E]",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) => (
  <div className="min-w-0">
    <h2 className="text-sm font-semibold text-[#5B6A7A]">{label}</h2>
    <p className={`mt-0.5 break-words whitespace-pre-wrap text-[13px] ${valueClassName}`}>
      {value}
    </p>
  </div>
);

const GPSViewDrawer: React.FC<GPSViewDrawerProps> = ({ record, onClose, onEdit }) => {
  const handleEdit = () => {
    if (!record) return;
    onClose();
    onEdit(record);
  };

  return (
    <RightDrawer
      isOpen={record !== null}
      onClose={onClose}
      title="GPS Details"
      width="w-full max-w-4xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={record ? handleEdit : undefined}
      editPermission="gps.edit"
    >
      <div className="p-3">
        {record && (
          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
            <div className="grid grid-cols-2 gap-3 px-3 py-3 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="GPS ID" value={record.gps_id} />
              <Detail label="Activation Date" value={formatDate(record.activation_date)} />
              <Detail label="Vendor" value={record.vendor || "-"} />
              <Detail
                label="Status"
                value={record.status === 1 ? "Active" : "Deactive"}
                valueClassName={record.status === 1 ? undefined : "font-semibold text-red-600"}
              />
              <Detail label="Created At" value={formatDate(record.created_at, true)} />
              <Detail label="Updated At" value={formatDate(record.updated_at, true)} />
            </div>
          </section>
        )}
      </div>
    </RightDrawer>
  );
};

export default GPSViewDrawer;
