import { upcoming } from "@/lib/katya-server";
import { forMirror } from "@/lib/public-origin";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const { regular, film, now } = await upcoming();
  const events = (regular ?? []).filter(e => e.published && e.startsAt >= now)
    .map(({id, title, startsAt, location, description}) => ({id, title, startsAt, location, description}));
  const cinema = film?.published ? {id:film.id,title:film.title,startsAt:film.startsAt,location:film.location,description:film.description} : null;
  return forMirror(request, Response.json({regular:regular===null?null:events,film:cinema,now}, {
    status:regular===null?503:200, headers:{"Cache-Control":"no-store"}
  }));
}
