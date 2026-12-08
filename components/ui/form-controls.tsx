import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

export function FormLabel({ label, required }: { label: string; required?: boolean }) {
  return <span className="mb-1.5 block text-sm font-medium text-[#18212b]">{label}{required ? " *" : ""}</span>;
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`form-control ${props.className ?? ""}`} />;
}

export function SelectInput({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`form-control ${props.className ?? ""}`}>{children}</select>;
}
