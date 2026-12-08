import RightDrawer from "@/components/ui/RightDrawer";
import PointDetailsSection from "@/components/points/PointDetailsSection";
import type { PointData } from "@/lib/api";

interface ViewPointDrawerProps {
  point: PointData | null;
  title: string;
  onClose: () => void;
  onEdit: (point: PointData) => void;
}

const ViewPointDrawer: React.FC<ViewPointDrawerProps> = ({
  point,
  title,
  onClose,
  onEdit,
}) => {
  const singular = title.endsWith("s") ? title.slice(0, -1) : title;

  const handleEdit = () => {
    if (!point) return;
    onClose();
    onEdit(point);
  };

  return (
    <RightDrawer
      isOpen={point !== null}
      onClose={onClose}
      title={`${singular} Details`}
      width="w-full max-w-2xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={point ? handleEdit : undefined}
      editPermission={
        title === "Loading Points" ? "loading-point.edit" : "unloading-point.edit"
      }
    >
      <div className="p-3">
        {point && <PointDetailsSection point={point} />}
      </div>
    </RightDrawer>
  );
};

export default ViewPointDrawer;
