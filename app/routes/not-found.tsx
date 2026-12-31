import { data } from "react-router";

// A catch-all route, so unknown addresses still run the root middleware (logs and headers).
export function loader() {
  throw data(null, 404);
}

export default function NotFound() {
  return null;
}
