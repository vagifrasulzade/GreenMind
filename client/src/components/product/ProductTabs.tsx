import { ReactNode } from "react";

export default function Placeholder({ children }: { children?: ReactNode }) {
  return <div>{children}</div>;
}
