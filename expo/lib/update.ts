import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { isNewer } from "./version";

export type Update = { version: string; url: string };

/** The newer Android build in the project's GitHub Releases, or null. The repository is stamped in at build time. */
export function useUpdate(): Update | null {
  const [update, setUpdate] = useState<Update | null>(null);
  useEffect(() => {
    const repo = process.env.EXPO_PUBLIC_RELEASES_REPO;
    const current = Constants.expoConfig?.version;
    if (Platform.OS !== "android" || !repo || !current) return;
    let live = true;
    fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((release: { tag_name?: string; assets?: { name: string; browser_download_url: string }[] } | null) => {
        const apk = release?.assets?.find((asset) => asset.name.endsWith(".apk"));
        if (live && release?.tag_name && apk && isNewer(release.tag_name, current)) {
          setUpdate({ version: release.tag_name.replace(/^v/, ""), url: apk.browser_download_url });
        }
      })
      // Offline or a private repository: the app simply stays on its version.
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return update;
}
