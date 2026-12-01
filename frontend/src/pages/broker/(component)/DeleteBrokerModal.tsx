import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteBrokerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  brokerName?: string;
  isDeleting?: boolean;
}

const DeleteBrokerModal: React.FC<DeleteBrokerModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  brokerName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Broker"
      itemType="broker"
      itemName={brokerName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteBrokerModal;
