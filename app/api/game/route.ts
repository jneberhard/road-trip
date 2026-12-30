import { clientKey, createThrottle, readJsonObject, RequestError } from "../../../lib/request-security";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { rooms } from "../../../db/schema";
import { continueTrivia, expireTriviaQuestion, beginConeMove, beginRoadChange, botTurn, cancelScenario, changeRoad, chooseDestination, confirmRoadChange, createGame, dismissCardReveal, discardHeldCard, dismissConstructionChoice, reviewConstructionChoice, waitAtConstruction, endTurn, hydrateGame, keepCardPrivate, moveTo, passConstruction, placeCone, playChangeRoadCard, playConstructionPass, relocateCone, resolveScenario, roll, showCardToPlayer, startGame, stayOnRoad, submitTriviaAnswer, type Game, type Road, type StopMix } from "../../../lib/game";
import { blackDotLocationIds } from "../../../lib/map-display";

export const dynamic = "force-dynamic";

type Action = {
  action: string;
  humans?: number;
  bots?: number;
  stopMix?: StopMix;
  name?: string;
  code?: string;
  token?: string;
  rev?: number;
  to?: string;
  edge?: string;
  targetEdge?: string;
  road?: Road;
  scenarioId?: string;
  choice?: string;
  correct?: boolean;
  triviaAnswer?: string;
  confirm?: boolean;
  play?: boolean;
  recipientSeat?: number;
  revealId?: string;
};

function publicGame(game: Game, viewerSeat: number, rev: number) {
  const visibleReveals=game.cardReveals.filter(reveal=>reveal.recipientSeat===viewerSeat&&game.players[reveal.ownerSeat]?.hand.includes(reveal.cardId));
  const privateChoice=viewerSeat!==game.turn&&['destination-choice','card-reveal','hand'].includes(game.phase);
  const visiblePhase=privateChoice?(game.phase==='destination-choice'?'move':'roll'):game.phase;
  return { ...game, rev, connectedHumans:game.players.filter(player=>!player.bot&&player.token).length, host: undefined, phase:visiblePhase, pendingScenario:game.phase==='event'||viewerSeat===game.turn?game.pendingScenario:null, pendingDestination:viewerSeat===game.turn?game.pendingDestination:null, roadChoicePending:viewerSeat===game.turn?game.roadChoicePending:false, roadChangeDot:viewerSeat===game.turn?game.roadChangeDot:null, roadChangeType:viewerSeat===game.turn?game.roadChangeType:null, scenarioDeck:[], scenarioDiscard:[], cardReveals:visibleReveals, players: game.players.map(({ token: _,reservedRoadCard: _reserved, ...player },ownerSeat) => ({...player,hand:ownerSeat===viewerSeat?player.hand:player.hand.filter(cardId=>visibleReveals.some(reveal=>reveal.ownerSeat===ownerSeat&&reveal.cardId===cardId))})) };
}

function response(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => alphabet[byte % alphabet.length]).join("");
}

const roomActions = new Set(["create", "join", "get", "expire-question", "dismiss-card-reveal", "start", "bot", "cone", "begin-cone-move", "pass-construction", "dismiss-construction", "review-construction", "wait-construction", "choose-destination", "begin-road-change", "confirm-road-change", "keep-card-private", "show-card", "stay-road", "relocate-cone", "switch-road", "play-change-road", "play-construction-pass", "discard-held", "resolve-scenario", "cancel-scenario", "roll", "move", "end", "submit-trivia-answer", "continue-trivia", "answer"]);
const allowRoomCreation = createThrottle(12, 60_000);
const allowRoomJoin = createThrottle(80, 60_000);

function validateAction(value: Record<string, unknown>): Action {
  if (typeof value.action !== "string" || !roomActions.has(value.action)) throw new RequestError(400, "Invalid action.");
  for (const [key, limit] of Object.entries({ name: 128, code: 6, token: 64, to: 200, edge: 400, targetEdge: 400, road: 32, scenarioId: 200, choice: 200, revealId: 200, triviaAnswer: 4000 })) {
    const field = value[key];
    if (field !== undefined && (typeof field !== "string" || field.length > limit)) throw new RequestError(400, "Invalid request.");
  }
  if (value.stopMix !== undefined && (!value.stopMix || typeof value.stopMix !== "object" || Array.isArray(value.stopMix))) throw new RequestError(400, "Invalid stop mix.");
  if (value.action !== "create" && value.action !== "join" && (typeof value.token !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value.token))) throw new RequestError(403, "Join this room before playing.");
  return value as Action;
}

export async function POST(req: Request) {
  try {
    const body = validateAction(await readJsonObject(req, 8 * 1024));
    if (body.action === "create" && !allowRoomCreation(clientKey(req))) return response({ error: "Too many room creation attempts. Try again in a minute." }, 429);
    if (body.action === "join" && !allowRoomJoin(clientKey(req))) return response({ error: "Too many join attempts. Try again in a minute." }, 429);
    return await roomAction(body);
  } catch (error) {
    if (error instanceof RequestError) return response({ error: error.message }, error.status);
    // Database errors can contain SQL, bind parameters, and private game state.
    if (!(error instanceof Error) || error.name !== "Error" || error.cause !== undefined) {
      console.error("Game request failed", error instanceof Error ? error.name : "UnknownError");
      return response({ error: "Unable to update the game." }, 503);
    }
    return response({ error: error.message }, 400);
  }
}

async function roomAction(body: Action, joinRetries = 7): Promise<Response> {
    const db = getDb();

    if (body.action === "create") {
      const game = createGame(body.humans ?? 1, body.bots ?? 0, (body.name || "Host").slice(0, 24), true, body.stopMix);
      const token = crypto.randomUUID();
      game.players[0].token = token;
      game.host = token;
      for (let attempt = 0; attempt < 8; attempt++) {
        const code = makeCode();
        const inserted = await db.insert(rooms).values({ code, state: game }).onConflictDoNothing().returning({ rev: rooms.rev });
        if (inserted.length) return response({ code, token, seat: 0, game: publicGame(game,0,inserted[0].rev) });
      }
      throw new Error("Please try creating a room again.");
    }

    const code = (body.code || "").toUpperCase();
    if (!/^[A-Z2-9]{6}$/.test(code)) throw new Error("Enter a six-character game code.");
    const [row] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!row) return response({ error: "Game code not found." }, 404);
    const beforeTrivia={phase:row.state.phase,question:row.state.pendingQuestion,submitted:row.state.submittedTriviaAnswer,deadline:row.state.questionDeadline};
    const game = hydrateGame(row.state as Game, blackDotLocationIds);
    const triviaMigrated=beforeTrivia.phase==='question'&&(game.phase!==beforeTrivia.phase||game.pendingQuestion!==beforeTrivia.question||game.submittedTriviaAnswer!==beforeTrivia.submitted||game.questionDeadline!==beforeTrivia.deadline);
    let seat = game.players.findIndex((player) => player.token && player.token === body.token);
    let token = body.token;

    if (body.action === "join") {
      if (seat >= 0) return response({ game: publicGame(game,seat,row.rev), seat, token, code });
      if (game.phase !== "lobby") throw new Error("This game has already started.");
      const openSeat = game.players.findIndex((player) => !player.bot && !player.token);
      if (openSeat < 0) throw new Error("This room is full.");
      seat = openSeat;
      token = crypto.randomUUID();
      game.players[openSeat].token = token;
      game.players[openSeat].name = (body.name || "Driver").slice(0, 24);
    } else {
      if (seat < 0) return response({ error: "Join this room before playing." }, 403);
      // Persist a migrated legacy prompt/result before accepting any answer
      // so an old browser cannot submit a response to a changed question.
      if(triviaMigrated){
        const [migrated]=await db.update(rooms).set({state:game,rev:row.rev+1,updated:new Date()}).where(and(eq(rooms.code,code),eq(rooms.rev,row.rev))).returning({rev:rooms.rev});
        if(!migrated)return response({error:"The game changed. Please try again."},409);
        return response({game:publicGame(game,seat,migrated.rev),seat,...(body.action==="get"?{}:{error:"Trivia has been updated. Please review the current question or result."})},body.action==="get"?200:409);
      }
      const timedOut = game.phase === "question" && game.questionDeadline !== null && Date.now() >= game.questionDeadline;
      if (body.action === "get") {
        if (timedOut) expireTriviaQuestion(game);
        else return response({ game: publicGame(game,seat,row.rev), seat });
      } else if (body.action === "expire-question") {
        if (!timedOut) throw new Error("The trivia timer has not expired.");
        expireTriviaQuestion(game);
      } else if (body.rev !== row.rev) return response({ error: "The game changed. Please try again.", game: publicGame(game,seat,row.rev) }, 409);
      else if (body.action === "dismiss-card-reveal") {
        if (!body.revealId) throw new Error("Choose a shared card to dismiss.");
        dismissCardReveal(game, body.revealId, seat);
      }
      else if (body.action === "start") {
        if (body.token !== game.host) throw new Error("Only the host can start.");
        if (game.phase !== "lobby") throw new Error("Game already started.");
        if (game.players.some((player) => !player.bot && !player.token)) throw new Error("Wait for all human drivers to join.");
        startGame(game);
      } else if (body.action === "bot") {
        if (!game.players[game.turn].bot) throw new Error("It is a human turn.");
        botTurn(game, blackDotLocationIds);
      } else {
        if (seat !== game.turn) throw new Error("It is another driver’s turn.");
        if (body.action === "cone") {
          if (!body.edge) throw new Error("Choose a black dot for your cone.");
          placeCone(game, body.edge, blackDotLocationIds);
        } else if (body.action === "begin-cone-move") {
          if (!body.edge) throw new Error("Choose a nearby cone to move.");
          beginConeMove(game, body.edge);
        } else if (body.action === "pass-construction") {
          if (!body.edge) throw new Error("Choose a construction zone to pass through.");
          passConstruction(game, body.edge, body.scenarioId);
        } else if (body.action === "dismiss-construction") {
          dismissConstructionChoice(game);
        } else if (body.action === "review-construction") {
          reviewConstructionChoice(game);
        } else if (body.action === "wait-construction") {
          waitAtConstruction(game);
        } else if (body.action === "choose-destination") {
          chooseDestination(game, !!body.play);
        } else if (body.action === "begin-road-change") {
          if (!body.to || !body.road) throw new Error("Choose the dot and road type you want to use.");
          beginRoadChange(game, body.to, body.road);
        } else if (body.action === "confirm-road-change") {
          confirmRoadChange(game, !!body.confirm);
        } else if (body.action === "keep-card-private") {
          if (!body.scenarioId) throw new Error("Choose the newly drawn card.");
          keepCardPrivate(game, body.scenarioId);
        } else if (body.action === "show-card") {
          if (!body.scenarioId || body.recipientSeat===undefined) throw new Error("Choose a card and another driver.");
          showCardToPlayer(game, body.scenarioId, body.recipientSeat);
        } else if (body.action === "stay-road") {
          stayOnRoad(game);
        } else if (body.action === "relocate-cone") {
          if (!body.targetEdge) throw new Error("Choose a new black dot for the cone.");
          relocateCone(game, body.targetEdge, blackDotLocationIds);
        } else if (body.action === "switch-road") {
          if (!body.road) throw new Error("Choose a road type.");
          changeRoad(game, body.road);
        } else if (body.action === "play-change-road") {
          if (!body.road || !body.scenarioId) throw new Error("Choose a held Change Road Card and road type.");
          playChangeRoadCard(game, body.scenarioId, body.road);
        } else if (body.action === "play-construction-pass") {
          if (!body.scenarioId) throw new Error("Choose a held Construction Pass card.");
          playConstructionPass(game, body.scenarioId);
        } else if (body.action === "discard-held") {
          if (!body.scenarioId) throw new Error("Choose a card to discard.");
          discardHeldCard(game, body.scenarioId);
        } else if (body.action === "resolve-scenario") {
          resolveScenario(game, body.choice, blackDotLocationIds);
        } else if (body.action === "cancel-scenario") {
          if (!body.scenarioId) throw new Error("Choose a birthday or Christmas card.");
          cancelScenario(game, body.scenarioId);
        } else if (body.action === "roll") roll(game);
        else if (body.action === "move") {
          if (!body.to) throw new Error("Choose a road space.");
          moveTo(game, body.to);
        } else if (body.action === "end") {
          if (game.phase !== "move") throw new Error("Roll before ending your turn.");
          endTurn(game);
        } else if (body.action === "submit-trivia-answer") {
          submitTriviaAnswer(game, body.triviaAnswer ?? "");
        } else if (body.action === "continue-trivia") {
          continueTrivia(game);
        } else if (body.action === "answer") {
          throw new Error("Trivia is now graded automatically. Refresh the game.");
        }
        else throw new Error("Unknown action.");
      }
    }

    const [updated] = await db.update(rooms).set({ state: game, rev: row.rev + 1, updated: new Date() })
      .where(and(eq(rooms.code, code), eq(rooms.rev, row.rev))).returning({ rev: rooms.rev });
    if (!updated) {
      // Joining changes a seat only after the compare-and-swap succeeds.
      // If another guest won the race, retry against the new room revision.
      if (body.action === "join" && joinRetries > 0) return roomAction(body, joinRetries - 1);
      const [latest] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
      const currentSeat = latest?.state.players.findIndex(player => player.token && player.token === body.token) ?? -1;
      return response({
        error: "Another player just updated the room. Try again.",
        ...(latest && currentSeat >= 0 ? { game: publicGame(latest.state,currentSeat,latest.rev) } : {}),
      }, 409);
    }
    return response({ game: publicGame(game,seat,updated.rev), seat, token, code });
}
