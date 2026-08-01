import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { deletePaste } from '@/lib/api';
import { toast } from 'sonner';

interface DeleteDialogProps {
  pasteId: string;
  ownerToken: string;
  onDeleted: () => void;
}

/** Confirm-dialog for deleting a paste the user owns */
const DeleteDialog: React.FC<DeleteDialogProps> = ({ pasteId, ownerToken, onDeleted }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePaste(pasteId, ownerToken);
      toast.success('Paste deleted');
      onDeleted();
    } catch {
      toast.error('Failed to delete paste');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" id="delete-paste-btn">
          <Trash2 className="w-4 h-4 mr-1" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this paste?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The paste and all its views will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={deleting} id="confirm-delete-btn">
            {deleting ? 'Deleting…' : 'Delete permanently'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteDialog;
