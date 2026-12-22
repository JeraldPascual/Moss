import { dashboardUrl } from '../vercel/api';
export type PreviewAction = { clickAction: string; clickActionData?: Record<string, unknown> };
export function previewActions({ configure, refresh, select, open, error }: {
  configure: () => void; refresh: () => Promise<void>; select: () => void;
  open: (url: string) => Promise<unknown>; error: () => void;
}) {
  return async ({ clickAction, clickActionData }: PreviewAction) => {
    try {
      if (clickAction === 'CONFIGURE') configure();
      else if (clickAction === 'SELECT_WIDGET') select();
      else if (clickAction === 'REFRESH') await refresh();
      else if (clickAction === 'OPEN_DEPLOYMENT') {
        const value = clickActionData?.uri;
        const url = typeof value === 'string' ? dashboardUrl(value) : null;
        if (url) await open(url); else error();
      }
    } catch { error(); }
  };
}
