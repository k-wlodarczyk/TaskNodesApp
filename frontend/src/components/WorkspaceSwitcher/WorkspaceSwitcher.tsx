import { useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
  Separator,
} from "react-aria-components";
import { Check, ChevronDown, Plus, Settings } from "lucide-react";
import type { Workspace } from "../../types/workspace";
import { getWorkspacePath } from "../../utils/workspaceSlug";
import WorkspaceDialog from "../WorkspaceDialog/WorkspaceDialog";
import styles from "./WorkspaceSwitcher.module.scss";

type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  current: Workspace | undefined;
  onSelect: (workspace: Workspace) => void;
  onCreated: (workspace: Workspace) => void;
};

export default function WorkspaceSwitcher({
  workspaces,
  current,
  onSelect,
  onCreated,
}: WorkspaceSwitcherProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className={styles.switcher}>
      <span className={styles.label} aria-hidden>
        Workspace
      </span>
      <MenuTrigger>
        <Button
          className={styles.trigger}
          aria-label={
            current ? `Workspace: ${current.name}` : "Select workspace"
          }
        >
          <span className={styles.name}>
            {current?.name ?? "Select workspace"}
          </span>
          <ChevronDown size={16} aria-hidden />
        </Button>
        <Popover className={styles.popover} placement="bottom start">
          <Menu className={styles.menu}>
            <MenuSection
              aria-label="Workspaces"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={current ? [current._id] : []}
            >
              {workspaces.map((workspace) => (
                <MenuItem
                  key={workspace._id}
                  id={workspace._id}
                  textValue={workspace.name}
                  className={styles.item}
                  onAction={() => {
                    if (workspace._id !== current?._id) {
                      onSelect(workspace);
                    }
                  }}
                >
                  {({ isSelected }) => (
                    <>
                      <span className={styles.name}>{workspace.name}</span>
                      {isSelected && <Check size={16} aria-hidden />}
                    </>
                  )}
                </MenuItem>
              ))}
            </MenuSection>
            <Separator className={styles.separator} />
            {current?.role === "owner" && (
              <MenuItem
                textValue="Workspace settings"
                className={styles.item}
                href={`${getWorkspacePath(current)}/settings`}
              >
                <span className={styles.action}>
                  <Settings size={16} aria-hidden />
                  Workspace settings
                </span>
              </MenuItem>
            )}
            <MenuItem
              textValue="New workspace"
              className={styles.item}
              onAction={() => setIsDialogOpen(true)}
            >
              <span className={styles.action}>
                <Plus size={16} aria-hidden />
                New workspace
              </span>
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>

      <WorkspaceDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onCreated={(workspace) => {
          setIsDialogOpen(false);
          onCreated(workspace);
        }}
      />
    </div>
  );
}
