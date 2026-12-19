import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { componentRegistry } from "./quartz/components/registry"
import { socialImage } from "./socialImage"

// Must run before loadQuartzConfig(): custom social preview with safe side margins.
componentRegistry.setOptionOverrides("@quartz-community/og-image", { imageStructure: socialImage })

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
