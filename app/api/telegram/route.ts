import {configure,telegram} from '@/app/practice-connections'
export const dynamic='force-dynamic'
export async function POST(r:Request){return telegram(r)}
