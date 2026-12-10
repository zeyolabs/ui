export const RAIL_KEY = Symbol('sidebar-rail');
export const GROUP_KEY = Symbol('sidebar-rail-group');

/** Set by `SidebarRailGroup`: children report whether they are the current page. */
export type GroupContext = { report: (id: symbol, active: boolean) => void };
/** Set by `SidebarRail`: whether its rows render icon-only. */
export type RailContext = { readonly collapsed: boolean };
