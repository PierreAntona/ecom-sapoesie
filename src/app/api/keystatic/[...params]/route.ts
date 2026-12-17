import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";
import { isKeystaticEnabled } from "@/lib/keystatic-access";

/**
 * Handler créé à chaque requête, et non au chargement du module : Keystatic lit les
 * identifiants de l'app GitHub (KEYSTATIC_*) à sa création. En dev, l'assistant de
 * création de l'app les écrit dans .env pendant que le serveur tourne ; un handler
 * créé trop tôt les ignorerait et renverrait « Not Found » au retour de GitHub.
 */
const handler = () => makeRouteHandler({ config });
const notFound = () => new Response("Not Found", { status: 404 });

export const GET = (request: Request) => (isKeystaticEnabled() ? handler().GET(request) : notFound());
export const POST = (request: Request) => (isKeystaticEnabled() ? handler().POST(request) : notFound());
