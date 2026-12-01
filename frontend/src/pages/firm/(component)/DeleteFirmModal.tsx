import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteFirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  firmName?: string;
  isDeleting?: boolean;
}

const DeleteFirmModal: React.FC<DeleteFirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  firmName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Firm"
      itemType="firm"
      itemName={firmName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteFirmModal;
