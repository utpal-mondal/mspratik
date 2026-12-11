import { useEffect, useState, type ReactNode } from "react";
import RightDrawer from "@/components/ui/RightDrawer";
import { tripApi, type FolioData, type TripData } from "@/lib/api";
import type { TripLookup, TripLookups } from "@/features/loading-entry/types";

interface ViewLoadingEntryDrawerProps {
  tripId: number | null;
  folio: FolioData | null;
  onClose: () => void;
  onEdit: (tripId: number) => void;
}

const formatDisplayDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value || "-";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const displayValue = (value: string | number | null | undefined) =>
  value == null || value === "" ? "-" : String(value);

const displayAmount = (value: number | null) =>
  value == null
    ? "-"
    : value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const lookupName = (options: TripLookup[], id: number | null) =>
  options.find((option) => option.id === id)?.name || "-";

const Detail = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="min-w-0">
    <h3 className="text-[14px] font-semibold text-[#5B6A7A]">{label}</h3>
    <p className="whitespace-pre-wrap break-words text-[13px] text-[#17222E]">
      {value}
    </p>
  </div>
);

const DetailSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <h2 className="border-b border-[#EDF1F6] px-3 py-1.5 text-[15px] font-semibold text-[#0F2A47]">
      {title}
    </h2>
    <div className="grid grid-cols-2 gap-x-3 gap-y-2 px-3 py-2 sm:grid-cols-3 lg:grid-cols-6">
      {children}
    </div>
  </section>
);

const ViewLoadingEntryDrawer: React.FC<ViewLoadingEntryDrawerProps> = ({
  tripId,
  folio,
  onClose,
  onEdit,
}) => {
  const [trip, setTrip] = useState<TripData | null>(null);
  const [lookups, setLookups] = useState<TripLookups | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (tripId === null) {
      setTrip(null);
      setLookups(null);
      setLoadError("");
      return;
    }

    let active = true;
    const loadDetails = async () => {
      setLoading(true);
      setTrip(null);
      setLookups(null);
      setLoadError("");
      try {
        const [tripResponse, lookupResponse] = await Promise.all([
          tripApi.getTrip(tripId),
          tripApi.getLookups(),
        ]);
        const tripData = tripResponse?.data as TripData | undefined;
        const lookupData = lookupResponse?.data as TripLookups | undefined;
        if (!tripData || !lookupData) {
          throw new Error("Loading entry details were not returned");
        }
        if (active) {
          setTrip(tripData);
          setLookups(lookupData);
        }
      } catch (error) {
        console.error("Error loading loading-entry details:", error);
        if (active) setLoadError("Unable to load loading-entry details.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDetails();
    return () => {
      active = false;
    };
  }, [tripId]);

  const handleEdit = () => {
    if (tripId === null) return;
    onClose();
    onEdit(tripId);
  };

  const vehicle =
    trip && lookups
      ? lookups.vehicles.find((option) => option.id === trip.vehicle_id)
      : undefined;

  return (
    <RightDrawer
      isOpen={tripId !== null}
      onClose={onClose}
      title="Loading Entry Details"
      width="w-full max-w-7xl"
      onEdit={trip ? handleEdit : undefined}
      editPermission="folio.edit"
    >
      <div className="space-y-2 p-2">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#5B6A7A]">
            Loading entry details...
          </div>
        ) : loadError ? (
          <div className="py-12 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : trip && lookups ? (
          <>
            <DetailSection title="Folio Details">
              <Detail label="Folio No" value={displayValue(folio?.folio_no)} />
              <Detail
                label="Folio Date"
                value={folio ? formatDisplayDate(folio.date) : "-"}
              />
              <Detail label="Branch" value={displayValue(folio?.branch.name)} />
            </DetailSection>

            <DetailSection title="GR/Challan Details">
              <Detail label="GR/Challan No" value={trip.gr_challan_no} />
              <Detail label="Date" value={formatDisplayDate(trip.date)} />
              <Detail label="Invoice No" value={trip.invoice_no} />
              <Detail
                label="Billing Weighment (Client)"
                value={displayValue(trip.billing_weighment_client)}
              />
              <Detail
                label="Billing Weighment (Broker)"
                value={displayValue(trip.billing_weighment_broker)}
              />
              <Detail
                label="Weight (PORT)"
                value={displayValue(trip.weight_port)}
              />
              <Detail
                label="Weight (GRN)"
                value={displayValue(trip.weight_grn)}
              />
              <Detail
                label="Weight (Other)"
                value={displayValue(trip.weight_other)}
              />
              <Detail
                label="Product"
                value={lookupName(lookups.products, trip.product_id)}
              />
              <Detail
                label="Loading Point"
                value={lookupName(
                  lookups.loading_points,
                  trip.loading_point_id,
                )}
              />
              <Detail
                label="Unloading Point"
                value={lookupName(
                  lookups.unloading_points,
                  trip.unloading_point_id,
                )}
              />
              <Detail
                label="Product Condition"
                value={displayValue(trip.product_condition_on_loading)}
              />
              <Detail
                label="Vessel Name"
                value={lookupName(lookups.vessals, trip.vessal_id)}
              />
              <Detail
                label="Firm"
                value={lookupName(lookups.firms, trip.firm_id)}
              />
              <Detail label="Session" value={displayValue(trip.session)} />
            </DetailSection>

            <DetailSection title="Vehicle Details">
              <Detail label="Vehicle No" value={displayValue(vehicle?.name)} />
              <Detail
                label="RC No"
                value={displayValue(trip.vehicle_rc_no || vehicle?.rc_number)}
              />
              <Detail label="Wheel" value={displayValue(trip.wheel)} />
              <Detail
                label="Vehicle Type"
                value={displayValue(trip.vehicle_type)}
              />
            </DetailSection>

            <DetailSection title="Broker Details">
              <Detail
                label="Broker Name"
                value={lookupName(lookups.brokers, trip.broker_id)}
              />
              <Detail
                label="Upper Limit Condition"
                value={displayValue(trip.upper_limit_condition)}
              />
              <Detail
                label="Broker Payment Type"
                value={displayValue(trip.broker_payment_type)}
              />
              <Detail
                label="Broker Price"
                value={displayAmount(trip.broker_price)}
              />
              <Detail label="Fuel Qty" value={displayValue(trip.fuel_qty)} />
              <Detail
                label="Fuel Price"
                value={displayAmount(trip.fuel_price)}
              />
              <Detail
                label="Fuel Advance"
                value={displayAmount(trip.fuel_advance)}
              />
              <Detail
                label="Pump Name"
                value={lookupName(lookups.pumps, trip.pump_id)}
              />
              <Detail
                label="Cash Advance"
                value={displayAmount(trip.cash_advance)}
              />
              <Detail
                label="Advance From Client"
                value={displayAmount(trip.advance_from_client)}
              />
              <Detail
                label="Transporting Charges"
                value={displayAmount(trip.transporting_charges)}
              />
              <Detail
                label="Total Advance"
                value={displayAmount(trip.total_advance)}
              />
            </DetailSection>

            <DetailSection title="Client Details">
              <Detail
                label="Client Name"
                value={lookupName(lookups.clients, trip.client_id)}
              />
              <Detail
                label="Client Price"
                value={displayAmount(trip.client_price)}
              />
              <Detail
                label="Client Payment Type"
                value={displayValue(trip.client_payment_type)}
              />
              <Detail
                label="Client Advance"
                value={displayAmount(trip.client_advance)}
              />
              <Detail
                label="Consignee Name"
                value={lookupName(lookups.consignors, trip.consignor_id)}
              />
            </DetailSection>
          </>
        ) : null}
      </div>
    </RightDrawer>
  );
};

export default ViewLoadingEntryDrawer;
