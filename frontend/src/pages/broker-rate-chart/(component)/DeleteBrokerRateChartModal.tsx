import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";

interface DeleteBrokerRateChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  entryLabel?: string;
  isDeleting: boolean;
}

const DeleteBrokerRateChartModal: React.FC<DeleteBrokerRateChartModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  entryLabel,
  isDeleting,
}) => (
  <DeleteConfirmationModal
    isOpen={isOpen}
    onClose={onClose}
    onConfirm={onConfirm}
    title="Delete Broker Rate Chart"
    itemType="broker rate chart entry"
    itemName={entryLabel}
    isDeleting={isDeleting}
  />
);

export default DeleteBrokerRateChartModal;
