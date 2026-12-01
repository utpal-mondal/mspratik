import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  vehicleNumber?: string;
  isDeleting?: boolean;
}

const DeleteVehicleModal: React.FC<DeleteVehicleModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  vehicleNumber,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Vehicle"
      itemType="vehicle"
      itemName={vehicleNumber}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteVehicleModal;
