import { useCallback, useSyncExternalStore } from "react";

export default function useGridRowSelection(node) {
  const subscribe = useCallback((onChange) => {
    node.addEventListener("rowSelected", onChange);
    return () => node.removeEventListener("rowSelected", onChange);
  }, [node]);
  const getSnapshot = useCallback(() => node.isSelected() === true, [node]);

  return useSyncExternalStore(subscribe, getSnapshot);
}
