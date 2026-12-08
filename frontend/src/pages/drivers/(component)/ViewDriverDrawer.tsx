import RightDrawer from "@/components/ui/RightDrawer";
import { DriverRecord } from "@/types/drivers/types";
import DriverViewDetailsSection from "./DriverViewDetailsSection";

interface ViewDriverDrawerProps {
  driver: DriverRecord | null;
  onClose: () => void;
  onEdit: (driver: DriverRecord) => void;
}

const ViewDriverDrawer: React.FC<ViewDriverDrawerProps> = ({
  driver,
  onClose,
  onEdit,
}) => {
  const handleEdit = () => {
    if (!driver) return;
    onClose();
    onEdit(driver);
  };

  return (
    <RightDrawer
      isOpen={driver !== null}
      onClose={onClose}
      title="Driver Details"
      width="w-full max-w-4xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={driver ? handleEdit : undefined}
      editPermission="driver.edit"
    >
      <div className="p-3">
        {driver && <DriverViewDetailsSection driver={driver} />}
      </div>
    </RightDrawer>
  );
};

export default ViewDriverDrawer;
