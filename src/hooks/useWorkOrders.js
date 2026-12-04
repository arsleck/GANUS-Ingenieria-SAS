import { useCallback, useEffect, useState } from "react";

import {
  getFilteredWorkOrders,
  getWorkOrdersSummary,
} from "../services/makeService";

export default function useWorkOrders(initialFilters = {}) {
  const [filters, setFilters] = useState(initialFilters);
  const [, setVersion] = useState(0);

  const refresh = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  useEffect(() => {
    const handler = refresh;
    window.addEventListener("make-updated", handler);
    return () => window.removeEventListener("make-updated", handler);
  }, [refresh]);

  return {
    filters,
    setFilters,
    orders: getFilteredWorkOrders(filters),
    summary: getWorkOrdersSummary(),
    refresh,
  };
}
