import { useRouter } from "next/router";
import RightDrawer from "@/components/ui/RightDrawer";
import { VehicleRecord } from "@/types/vehicles/types";
import VehicleViewDetailsSection from "./VehicleViewDetailsSection";

interface ViewVehicleDrawerProps {
  vehicle: VehicleRecord | null;
  onClose: () => void;
}

const ViewVehicleDrawer: React.FC<ViewVehicleDrawerProps> = ({
  vehicle,
  onClose,
}) => {
  const router = useRouter();

  const handleEdit = () => {
    if (!vehicle) return;
    onClose();
    void router.push(`/vehicles/update?id=${vehicle.id}`);
  };

  return (
    <RightDrawer
      isOpen={vehicle !== null}
      onClose={onClose}
      title="Vehicle Details"
      width="w-full max-w-5xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={vehicle ? handleEdit : undefined}
      editPermission="vehicle.edit"
    >
      <div className="p-3">
        {vehicle && <VehicleViewDetailsSection vehicle={vehicle} />}
      </div>
    </RightDrawer>
  );
};

export default ViewVehicleDrawer;
