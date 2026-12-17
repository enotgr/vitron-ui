import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  "stories": ["../src/stories/vitron/**/*.stories.ts"],
  "addons": [
    "@storybook/addon-docs"
  ],
  "framework": {
    "name": "@storybook/angular",
    "options": {}
  }
};
export default config;