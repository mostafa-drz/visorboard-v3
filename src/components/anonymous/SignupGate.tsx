import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface SignupGateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SignupGate({ open, onOpenChange }: SignupGateProps) {
  const handleSignUp = () => {
    // TODO: Navigate to signup page in Milestone 2
    console.log('Sign up clicked');
  };

  const handleLater = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            We&apos;ve got the answers ready.
          </DialogTitle>
          <DialogDescription className="text-base">
            We&apos;ve prepared a few packages that perfectly fit the needs of your project.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-4">
          <Button onClick={handleSignUp} className="w-full">
            Sign Up
          </Button>
          <button
            onClick={handleLater}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            I&apos;ll do this later
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          By continuing, you agree to our Terms & Conditions and Privacy Policy.
        </p>
      </DialogContent>
    </Dialog>
  );
}
