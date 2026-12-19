import { useState } from "react";
import { toast } from "sonner";
import api from "../../services/api";

import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel
} from "@/components/ui/alert-dialog";

function DeleteReading({ reading, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);

      await api.delete(`/readings/${reading.id}`);

      toast.success("Reading deleted successfully");

      onSuccess();
      onClose();

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete reading."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <AlertDialogContent>

        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete this reading?
          </AlertDialogTitle>

          <AlertDialogDescription>
            Your reading of {reading.value} mg/dl will be permanently
            deleted. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Cancel
          </AlertDialogCancel>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </AlertDialogFooter>

      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteReading;