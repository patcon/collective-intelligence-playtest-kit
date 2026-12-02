import { QuestionIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '../shadcn/button.tsx';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../shadcn/dialog.tsx';

interface InfoDialogProps {
  info: ReactNode;
  /** Given, the dialog is opened from elsewhere (a page's `DemoControls`), and has no `?` button of its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A `?` button opening the demo's title and description, for a phone, where they'd take space from the views. */
export function InfoDialog({ info, open, onOpenChange }: InfoDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      {open === undefined && (
        <DialogTrigger render={<Button aria-label="About this demo" size="icon-sm" variant="ghost" />}>
          <QuestionIcon />
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogTitle className="sr-only">About this demo</DialogTitle>
        <div className="pr-6">{info}</div>
      </DialogContent>
    </Dialog>
  );
}
