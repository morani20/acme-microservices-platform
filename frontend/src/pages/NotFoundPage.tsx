import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div className="max-w-md">
        <div className="font-display text-7xl font-semibold gradient-text">404</div>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">
          We can't find that route
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for might have been moved, archived, or never existed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
