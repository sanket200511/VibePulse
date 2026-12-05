import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "../ui/ToastProvider";
import { getApiBaseUrl } from "../../lib/api-config";

interface AccountTokenButtonProps {
  authToken: string;
}

export function AccountTokenButton({ authToken }: AccountTokenButtonProps) {
  const [isCopying, setIsCopying] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyToken = async () => {
    if (isCopying) return;

    setIsCopying(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/auth/daemon-token`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!response.ok) {
        throw new Error(`Failed to load daemon token (${response.status})`);
      }

      const data = (await response.json()) as { token: string };
      if (!data.token) {
        throw new Error("The daemon token response was empty");
      }

      await navigator.clipboard.writeText(data.token);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy daemon token:", error);
      toast.emit({
        title: "Couldn't copy token",
        description: "Please try again. Your daemon token could not be loaded or copied.",
        type: "INFO",
      });
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopyToken()}
      disabled={isCopying}
      aria-label="Copy unique daemon token"
      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors disabled:opacity-50"
    >
      {copied ? (
        <Check aria-hidden="true" className="h-3 w-3 text-emerald-400" />
      ) : (
        <Copy aria-hidden="true" className="h-3 w-3" />
      )}
      <span>{isCopying ? "Copying…" : copied ? "Copied" : "Copy token"}</span>
    </button>
  );
}
