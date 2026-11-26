type StatusMessageProps = {
  message?: string;
  tone?: "success" | "error" | "info";
};

export function StatusMessage({ message, tone = "info" }: StatusMessageProps) {
  if (!message) {
    return null;
  }

  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-rose-200 bg-rose-50 text-rose-900",
    info: "border-sky-200 bg-sky-50 text-sky-900",
  };

  return (
    <p className={`rounded-md border px-4 py-3 text-sm ${styles[tone]}`}>
      {message}
    </p>
  );
}
