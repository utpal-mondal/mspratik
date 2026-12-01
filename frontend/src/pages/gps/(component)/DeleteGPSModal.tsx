import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteGPSModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  gpsID?: string;
  isDeleting?: boolean;
}

const DeleteGPSModal: React.FC<DeleteGPSModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  gpsID,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete GPS Record"
      itemType="GPS record"
      itemName={gpsID}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteGPSModal;
