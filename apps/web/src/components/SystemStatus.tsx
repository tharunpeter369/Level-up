import { loadConfig } from "../config.ts";
import { getApiStatus } from "../lib/api.ts";
import { describeStatus } from "../lib/describe-status.ts";
import styles from "./SystemStatus.module.css";

/** Footer line (spec DASH-1): whether the API and the database are reachable. */
export async function SystemStatus() {
  const { API_URL, API_SECRET } = loadConfig();
  const status = await getApiStatus(API_URL, fetch, API_SECRET);
  const { tone, text } = describeStatus(status, process.env.NODE_ENV === "development");
  return (
    <span className={styles.status} data-tone={tone}>
      {text}
    </span>
  );
}
