import { env } from 'cloudflare:workers'
import { handle } from './service.mjs'
import rules from '../../../lib/finish.mjs'

export const dynamic = 'force-dynamic'
export function GET(request: Request) { return handle(request,env.DB,rules) }
export function POST(request: Request) { return handle(request,env.DB,rules) }
