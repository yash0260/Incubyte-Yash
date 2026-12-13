import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  PropsWithChildren,
} from "react";
import { forwardRef } from "react";
export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function Button(props, ref): React.ReactElement {
  return (
    <button
      ref={ref}
      {...props}
      className={`rounded-xl bg-coral px-4 py-2 font-semibold text-white transition hover:bg-coral-dark disabled:opacity-50 ${props.className ?? ""}`}
    />
  );
});
export function Input(
  props: InputHTMLAttributes<HTMLInputElement>,
): React.ReactElement {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-ink outline-none focus:border-coral focus:ring-2 focus:ring-coral/20 ${props.className ?? ""}`}
    />
  );
}
export function Card({ children }: PropsWithChildren): React.ReactElement {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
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
export function Modal({ children }: PropsWithChildren): React.ReactElement {
  return (
    <div
      role="dialog"
      className="fixed inset-0 grid place-items-center bg-ink/30 p-4"
    >
      <Card>{children}</Card>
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
