import { createContext } from "react-router";
import type { AppEnv } from "./env.server";
import type { Supabase } from "./supabase.server";

export const envContext = createContext<AppEnv>();
export const requestIdContext = createContext<string>();
export const supabaseContext = createContext<Supabase>();

/** Set only by the `requireUser` middleware, so reading it on a public route throws. */
export const userIdContext = createContext<string>();
