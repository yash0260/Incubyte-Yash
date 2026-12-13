import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  InputHTMLAttributes,
  PropsWithChildren,
} from "react";
import { forwardRef, useEffect, useId, useRef } from "react";
export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function Button(props, ref): React.ReactElement {
  return (
    <button
      ref={ref}
      {...props}
      className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-coral px-4 py-2 font-semibold text-white transition hover:bg-coral-dark active:scale-[0.98] disabled:opacity-50 ${props.className ?? ""}`}
    />
  );
});
export function Input(
  props: InputHTMLAttributes<HTMLInputElement>,
): React.ReactElement {
  return (
    <input
      {...props}
      className={`min-h-11 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-ink outline-none transition focus:border-coral focus:ring-2 focus:ring-coral/20 ${props.className ?? ""}`}
    />
  );
}
export function Card({
  children,
  className = "",
  ...props
}: PropsWithChildren<ComponentPropsWithoutRef<"section">>): React.ReactElement {
  return (
    <section
      {...props}
      className={`rounded-2xl border border-ink/10 bg-white p-6 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}
export function Badge({ children }: PropsWithChildren): React.ReactElement {
  return (
    <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-ink">
      {children}
    </span>
  );
}
type ModalProps = PropsWithChildren<{
  title: string;
  onClose: () => void;
}>;

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  children,
  title,
  onClose,
}: ModalProps): React.ReactElement {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousActiveElement = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const focusFirstElement = (): void => {
      dialogRef.current
        ?.querySelector<HTMLElement>(focusableSelector)
        ?.focus();
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const elements = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector),
      );
      if (elements.length === 0) {
        event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    focusFirstElement();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [onClose]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <Card
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
        {children}
      </Card>
    </div>
  );
}
export function Toast({ children }: PropsWithChildren): React.ReactElement {
  return (
    <p role="alert" className="rounded-xl bg-ink px-4 py-3 text-sm text-white">
      {children}
    </p>
  );
}
