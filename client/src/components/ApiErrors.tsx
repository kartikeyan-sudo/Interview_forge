import { AlertCircle } from "lucide-react";

interface ApiErrorsProps {
  message: string;
}

export function ApiErrors({ message }: ApiErrorsProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-danger/10 border border-danger/30 p-4 text-sm text-danger animate-fade-in">
      <AlertCircle className="w-5 h-5 flex-shrink-0" />
      <div>{message}</div>
    </div>
  );
}
