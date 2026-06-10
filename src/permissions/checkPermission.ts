import type { PermissionScope } from "../types";

export function checkDataAccess(
  permission: PermissionScope,
  requestedFiles: string[]
): {
  ok: boolean;
  unauthorizedFiles: string[];
} {
  const unauthorizedFiles = requestedFiles.filter(
    (fileName) =>
      permission.deniedData.includes(fileName) ||
      !permission.allowedData.includes(fileName)
  );

  return {
    ok: unauthorizedFiles.length === 0,
    unauthorizedFiles
  };
}

export function checkActions(
  permission: PermissionScope,
  actions: string[]
): {
  ok: boolean;
  unauthorizedActions: string[];
} {
  const unauthorizedActions = actions.filter(
    (action) =>
      permission.deniedActions.includes(action) ||
      !permission.allowedActions.includes(action)
  );

  return {
    ok: unauthorizedActions.length === 0,
    unauthorizedActions
  };
}
