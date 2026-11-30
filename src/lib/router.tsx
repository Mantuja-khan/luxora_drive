import React, { useEffect } from "react";
import {
  Link as DomLink,
  NavLink as DomNavLink,
  useParams as useDomParams,
  useNavigate as useDomNavigate,
  useLocation as useDomLocation,
  type LinkProps as DomLinkProps,
  Outlet as DomOutlet,
} from "react-router-dom";

export interface ExtendedLinkProps extends Omit<DomLinkProps, "to"> {
  to?: string;
  params?: Record<string, string | number>;
  search?: any;
  hash?: string;
}

/**
 * Universal Link Component
 * Compatible with both standard React Router DOM and TanStack Router param syntax:
 * e.g. <Link to="/cars/:carId" /> or <Link to="/cars/$carId" params={{ carId: "abc" }} />
 */
export const Link = React.forwardRef<HTMLAnchorElement, ExtendedLinkProps>(
  ({ to = "/", params, search, hash, ...props }, ref) => {
    let resolvedTo = to;
    if (params && typeof to === "string") {
      Object.entries(params).forEach(([key, val]) => {
        resolvedTo = resolvedTo
          .replace(`$${key}`, String(val))
          .replace(`:${key}`, String(val));
      });
    }
    if (search && typeof search === "object") {
      const qs = new URLSearchParams(search).toString();
      if (qs) {
        resolvedTo = `${resolvedTo}${resolvedTo.includes("?") ? "&" : "?"}${qs}`;
      }
    }
    if (hash) {
      resolvedTo = `${resolvedTo}#${hash.replace(/^#/, "")}`;
    }
    return <DomLink ref={ref} to={resolvedTo} {...props} />;
  }
);
Link.displayName = "Link";

/**
 * Universal useParams Hook
 */
export function useParams<T = Record<string, string>>(_opts?: any): T {
  const params = useDomParams();
  return (params || {}) as unknown as T;
}

/**
 * Universal useNavigate Hook
 */
export function useNavigate() {
  const domNav = useDomNavigate();
  return (toOrOpts: any, opts?: any) => {
    if (typeof toOrOpts === "object" && toOrOpts?.to) {
      let resolved = toOrOpts.to;
      if (toOrOpts.params) {
        Object.entries(toOrOpts.params).forEach(([k, v]) => {
          resolved = resolved
            .replace(`$${k}`, String(v))
            .replace(`:${k}`, String(v));
        });
      }
      return domNav(resolved, opts);
    }
    return domNav(toOrOpts, opts);
  };
}

/**
 * Universal useLocation Hook
 */
export function useLocation() {
  return useDomLocation();
}

/**
 * Compatibility wrapper for createFileRoute
 */
export function createFileRoute(_path: string) {
  return (config: any) => {
    const Component = config.component;
    Component.head = config.head;
    return Component;
  };
}

export function createRootRouteWithContext<T = any>() {
  return () => (config: any) => config.component;
}

export function useRouter() {
  const navigate = useNavigate();
  const location = useLocation();
  return {
    navigate,
    location,
    invalidate: () => {},
  };
}

export function HeadContent() {
  return null;
}

export function Scripts() {
  return null;
}

export const Outlet = DomOutlet;

export {
  DomLink,
  DomNavLink,
  useDomParams,
  useDomNavigate,
  useDomLocation,
};
