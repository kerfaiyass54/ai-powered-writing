/**
 * Central UI configuration.
 *
 * Populate the user fields when authentication/user context is available.
 * Keep authorization decisions on the backend; these values are UI context only.
 */
export interface UiUserConfig {
  userId: string;
  role: string;
}

export interface UiConfig {
  user: UiUserConfig;
}

export const UI_CONFIG: UiConfig = {
  user: {
    userId: '',
    role: '',
  },
};
