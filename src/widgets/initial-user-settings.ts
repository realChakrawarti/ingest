import appConfig from "~/shared/app-config";
import type { ZUserSettings } from "~/entities/users/models";

export const initialUserSettings: ZUserSettings = {
  historyDays: 15,
  playbackRate: 1,
  syncId: "",
  videoLanguage: "",
  watchedPercentage: appConfig.watchedPercentage,
  thumbnailGrayscale: 0,
};
