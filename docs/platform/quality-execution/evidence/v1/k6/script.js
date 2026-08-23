/* global __ENV */
import http from "k6/http";
import { check } from "k6";
export const options = {
  vus: 1,
  duration: "5s",
  thresholds: { http_req_failed: ["rate<0.95"], http_req_duration: ["p(95)<5000"] },
};
export default function () {
  const res = http.get(__ENV.QXT_URL);
  check(res, { "status is not 0": (r) => r.status !== 0 });
}
