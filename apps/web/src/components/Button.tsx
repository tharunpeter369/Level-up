import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  /** One primary button per screen; everything else is secondary. Danger is for deleting. */
  variant?: "primary" | "secondary" | "danger";
};

export function Button({ variant = "secondary", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={styles.button} data-variant={variant} {...props} />;
}
