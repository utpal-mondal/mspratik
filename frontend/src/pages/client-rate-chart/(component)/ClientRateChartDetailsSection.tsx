import type { ClientRateChartRecord } from "@/types/client-rate-chart/types";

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

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <h3 className="text-sm font-semibold text-[#5B6A7A]">{label}</h3>
    <p className="mt-0.5 break-words text-sm text-[#17222E]">{value || "-"}</p>
  </div>
);

const ClientRateChartDetailsSection = ({
  entry,
}: {
  entry: ClientRateChartRecord;
}) => (
  <section className="rounded-md border border-[#D5DDE6] bg-white p-3 shadow-sm">
    <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
      <Detail label="From" value={formatDate(entry.from_date)} />
      <Detail label="To" value={formatDate(entry.to_date)} />
      <Detail label="Client" value={entry.client?.client_name ?? "-"} />
      <Detail label="Product" value={entry.product?.name ?? "-"} />
      <Detail label="Loading Point" value={entry.loading_point?.name ?? "-"} />
      <Detail label="Unloading Point" value={entry.unloading_point?.name ?? "-"} />
      <Detail
        label="Price"
        value={Number(entry.client_price).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      />
    </div>
  </section>
);

export default ClientRateChartDetailsSection;
