/**
 * The admin's franchise switches, read once per page and shared by every author-facing
 * component. Until the answer arrives, everything franchise-related stays hidden, so a
 * disabled feature never flashes on screen.
 */
import { useEffect, useState } from "react";
import { franchisePolicyFn } from "@/lib/news/franchise";

export type FranchisePolicy = {
  /** True once the switches are known; nothing franchise-related shows before this. */
  loaded: boolean;
  /** Authors may see the reward rates. */
  showRates: boolean;
  /** Authors may create franchise stories. */
  canCreate: boolean;
  /** Editors and admins: always true for staff, whatever the switches say. */
  isStaff: boolean;
  error: string;
};

const CLOSED: FranchisePolicy = { loaded: false, showRates: false, canCreate: false, isStaff: false, error: "" };

let snapshot: any = null;
let inFlight: Promise<any> | null = null;
const listeners = new Set<() => void>();

function load(): Promise<any> {
  inFlight ??= Promise.resolve()
    .then(() => franchisePolicyFn())
    .then((d) => {
      snapshot = d;
      return d;
    })
    .catch((e) => {
      inFlight = null;
      throw e;
    });
  return inFlight;
}

/** Call after an admin changes a switch, so every open page picks up the new setting. */
export function refreshFranchisePolicy() {
  snapshot = null;
  inFlight = null;
  listeners.forEach((fn) => fn());
}

function toPolicy(d: any): FranchisePolicy {
  return {
    loaded: true,
    showRates: !!d?.showRatesToAuthors,
    canCreate: !!d?.authorsCanCreate,
    isStaff: !!d?.isStaff,
    error: "",
  };
}

export function useFranchisePolicy(): FranchisePolicy {
  const [state, setState] = useState<FranchisePolicy>(() => (snapshot ? toPolicy(snapshot) : CLOSED));
  useEffect(() => {
    let live = true;
    const sync = () => {
      if (snapshot) {
        setState(toPolicy(snapshot));
        return;
      }
      load()
        .then((d) => live && setState(toPolicy(d)))
        .catch((e: any) => live && setState({ ...CLOSED, loaded: true, error: e?.message || "" }));
    };
    listeners.add(sync);
    sync();
    return () => {
      live = false;
      listeners.delete(sync);
    };
  }, []);
  return state;
}
