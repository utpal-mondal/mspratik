import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  driverName?: string;
  isDeleting?: boolean;
}

const DeleteDriverModal: React.FC<DeleteDriverModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  driverName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Driver"
      itemType="driver"
      itemName={driverName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteDriverModal;
