
import {
  Eye,
  Pencil,
  Trash2,
  UserRoundCog,
  HandCoins,
} from "lucide-react";

interface TableActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  onPayment?: () => void;
}

function TableActions({
  onView,
  onEdit,
  onDelete,
  onAssign,
  onPayment,
}: TableActionsProps) {
  const buttonClass = "rounded-lg p-2 transition-colors";

  return (
    <div className="flex items-center justify-end gap-2">
      {onView && (
        <button
          type="button"
          onClick={onView}
          title="View"
          aria-label="View"
          className={`${buttonClass} text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20`}
        >
          <Eye size={17} />
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          title="Edit"
          aria-label="Edit"
          className={`${buttonClass} text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20`}
        >
          <Pencil size={17} />
        </button>
      )}

      {onPayment && (
        <button
          type="button"
          onClick={onPayment}
          title="Record Payment"
          aria-label="Record Payment"
          className={`${buttonClass} text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20`}
        >
          <HandCoins size={17} />
        </button>
      )}

      {onAssign && (
        <button
          type="button"
          onClick={onAssign}
          title="Manage Assignments"
          aria-label="Manage Assignments"
          className={`${buttonClass} text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20`}
        >
          <UserRoundCog size={17} />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title="Delete"
          aria-label="Delete"
          className={`${buttonClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20`}
        >
          <Trash2 size={17} />
        </button>
      )}
    </div>
  );
}

export default TableActions;
