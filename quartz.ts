import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"
import { socialImage } from "./socialImage"

// Must run before loadQuartzConfig(): custom social preview with safe side margins.
ExternalPlugin.CustomOgImages({ imageStructure: socialImage })

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
