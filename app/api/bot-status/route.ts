import {publicState} from '@/app/practice-connections'
export const dynamic='force-dynamic'
export async function GET(){return publicState()}
