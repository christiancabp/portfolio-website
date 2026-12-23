import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: '0bxjr1em', dataset: 'production'},
  // The hosted Studio: https://christian-bermeo.sanity.studio (`npm run deploy`).
  studioHost: 'christian-bermeo',
  deployment: {appId: '6bc6677df216f00f4db261f2'},
})
