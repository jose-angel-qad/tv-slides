import type { StorybookConfig } from '@storybook/vue3-vite'
import remarkGfm from 'remark-gfm'

// Slides approved for the published Storybook (STORYBOOK_PUBLISH=1). Add a folder name here
// when a slide is approved. Local development (npm run storybook) always shows every slide.
const PUBLISHED_SLIDES = ['company-update', 'welcome', 'highlight', 'news', 'run-throughput', 'shift-throughput', 'run-speed', 'cycles', 'counts', 'discrete-location', 'hourly-counts', 'hourly-oee', 'units-man-hour', 'discrete-station', 'line-balance', 'pareto', 'run-fast-cycles', 'shift-fast-cycles']

declare const process: { env: Record<string, string | undefined> }

const publish = process.env.STORYBOOK_PUBLISH === '1'

const stories = publish
  ? [
      '../src/components/**/*.mdx',
      '../src/components/**/*.stories.@(ts|js)',
      '../src/stories/**/*.mdx',
      '../src/stories/**/*.stories.@(ts|js)',
      // `*.local.stories.ts` files (the secondary options kept on localhost) are not published.
      ...PUBLISHED_SLIDES.map((slide) => `../src/slides/${slide}/!(*.local).stories.@(ts|js)`),
    ]
  : ['../src/**/*.mdx', '../src/**/*.stories.@(ts|js)']

const config: StorybookConfig = {
  stories,
  addons: [
    {
      // remark-gfm renders Markdown tables and task lists in MDX pages (Guidelines).
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
  ],
  framework: { name: '@storybook/vue3-vite', options: {} },
}

export default config
