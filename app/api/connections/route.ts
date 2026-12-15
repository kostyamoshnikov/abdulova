import {configure,telegram} from '@/app/practice-connections'
export const dynamic='force-dynamic'
export async function GET(r:Request){return configure(r)}
export async function POST(r:Request){return configure(r)}
