import { PublicClientApplication } from "@azure/msal-browser";
import { msalConfig } from "./msalConfig";

// Singleton MSAL instance — created once
export const msalInstance = new PublicClientApplication(msalConfig);
