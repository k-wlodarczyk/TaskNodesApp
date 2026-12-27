import {
  Button,
  Header,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { Ellipsis } from "lucide-react";
import {
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  type Task,
  type TaskStatus,
} from "../../types/task";
import styles from "./TaskCardMenu.module.scss";

type TaskCardMenuProps = {
  task: Task;
  onMoveTo: (status: TaskStatus) => void;
};

export default function TaskCardMenu({ task, onMoveTo }: TaskCardMenuProps) {
  return (
    <MenuTrigger>
      <Button className={styles.trigger} aria-label={`Move ${task.title}`}>
        <Ellipsis size={18} aria-hidden />
      </Button>
      <Popover className={styles.popover} placement="bottom end">
        <Menu className={styles.menu}>
          <MenuSection>
            <Header className={styles.header}>Move to</Header>
            {TASK_STATUSES.filter((status) => status !== task.status).map(
              (status) => (
                <MenuItem
                  key={status}
                  className={styles.item}
                  onAction={() => onMoveTo(status)}
                >
                  {TASK_STATUS_LABELS[status]}
                </MenuItem>
              ),
            )}
          </MenuSection>
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
