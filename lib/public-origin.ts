/** Only the no-cookie public feed and the public inquiry form use this origin. */
export const mirrorOrigin = "https://kostyamoshnikov.github.io";

export function forMirror(request: Request, response: Response) {
  response.headers.append("Vary","Origin");
  if (request.headers.get("origin") === mirrorOrigin) {
    response.headers.set("Access-Control-Allow-Origin", mirrorOrigin);
  }
  return response;
}
