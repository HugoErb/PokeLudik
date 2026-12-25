import { Config } from '@remotion/cli/config';
import { enableTailwind } from '@remotion/tailwind';

Config.overrideWebpackConfig(enableTailwind);
Config.setOverwriteOutput(true);
