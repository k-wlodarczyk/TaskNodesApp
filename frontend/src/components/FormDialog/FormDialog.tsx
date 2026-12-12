import type { ReactNode } from "react";
import {
  Button,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { X } from "lucide-react";
import styles from "./FormDialog.module.scss";

type FormDialogProps = {
  title: string;
  subtitle?: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  isDismissable?: boolean;
  children: (close: () => void) => ReactNode;
};

export default function FormDialog({
  title,
  subtitle,
  isOpen,
  onOpenChange,
  isDismissable = false,
  children,
}: FormDialogProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={isDismissable}
      className={styles.overlay}
    >
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          {({ close }) => (
            <>
              <header className={styles.header}>
                <div>
                  <Heading slot="title" className={styles.title}>
                    {title}
                  </Heading>
                  {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </div>
                <Button
                  className={styles.closeBtn}
                  aria-label="Close"
                  onPress={close}
                >
                  <X size={18} aria-hidden />
                </Button>
              </header>

              {children(close)}
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
