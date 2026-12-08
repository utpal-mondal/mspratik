import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";

interface DeleteClientRateChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  entryLabel?: string;
  isDeleting: boolean;
}

const DeleteClientRateChartModal: React.FC<DeleteClientRateChartModalProps> = ({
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
    title="Delete Client Rate Chart"
    itemType="client rate chart entry"
    itemName={entryLabel}
    isDeleting={isDeleting}
  />
);

export default DeleteClientRateChartModal;
