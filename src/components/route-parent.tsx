import { Outlet, useChildMatches } from "@tanstack/react-router";
import type { ComponentType } from "react";

/**
 * For a page that also has sub-routes (e.g. /reporters and /reporters/dashboard):
 * show the sub-route when one matches, otherwise the page itself.
 */
export function routeParent(Page: ComponentType) {
  return function RouteParent() {
    const hasChild = useChildMatches({ select: (matches) => matches.length > 0 });
    return hasChild ? <Outlet /> : <Page />;
  };
}
