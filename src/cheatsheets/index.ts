import { CHAINS } from './chains'
import { ETHEREUM } from './ethereum'
import { FOUNDRY } from './foundry'
import { GRAFANA } from './grafana'
import { POSTGRES_LOCKS } from './postgresLocks'
import type { Cheatsheet } from './types'
import { VMALERT } from './vmalert'

/** All cheatsheets, in tab order. */
export const CHEATSHEETS: Cheatsheet[] = [ETHEREUM, CHAINS, FOUNDRY, VMALERT, GRAFANA, POSTGRES_LOCKS]
